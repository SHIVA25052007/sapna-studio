import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEntry, addEntry, loadEntries, deleteEntry, exportData, validateImport, importEntries,
  loadSettings, saveSettings, clearSettings, clearAllData, sanitizeSettings, createEntryId,
  STORAGE_KEYS, MAX_ENTRIES, DEFAULT_SETTINGS
} from '../js/store.js';
import { makeEntry, memoryStorage } from './helpers.js';

const TEXT_ONE = 'I was flying over a wide river with my mother and felt happy.';

function validBackup(entries, extra = {}) {
  return { app: 'Sapna Studio', schemaVersion: 1, exportedAt: '2026-05-01T10:00:00.000Z', entries, ...extra };
}

function validRawEntry(overrides = {}) {
  return { ...makeEntry(TEXT_ONE), ...overrides };
}

test('createEntry returns a canonical, JSON-safe entry', () => {
  const entry = makeEntry(TEXT_ONE);
  assert.deepEqual(Object.keys(entry).sort(), ['analysis', 'date', 'id', 'story', 'text']);
  assert.match(entry.id, /^[A-Za-z0-9][A-Za-z0-9_-]{5,63}$/);
  assert.equal(entry.text, TEXT_ONE);
  assert.equal(entry.story.engine, 'local');
  assert.deepEqual(Object.keys(entry.analysis.themes[0]).sort(), ['count', 'id', 'label']);
  assert.deepEqual(Object.keys(entry.analysis.emotions[0]).sort(), ['count', 'id', 'label']);
  assert.equal(entry.analysis.symbols[0].term.length > 0, true);
  assert.deepEqual(JSON.parse(JSON.stringify(entry)), entry);
  assert.notEqual(createEntryId(), createEntryId());
});

test('createEntry rejects malformed data instead of storing it', () => {
  const good = makeEntry(TEXT_ONE);
  const base = { id: good.id, date: good.date, text: good.text, analysis: good.analysis, story: good.story };
  assert.throws(() => createEntry({ ...base, text: '' }), /text/);
  assert.throws(() => createEntry({ ...base, id: 'bad id!' }), /id/);
  assert.throws(() => createEntry({ ...base, date: 'yesterday' }), /date/);
  assert.throws(() => createEntry({ ...base, analysis: { ...good.analysis, mood: 3 } }), /mood/);
  assert.throws(() => createEntry({ ...base, story: { ...good.story, acts: good.story.acts.slice(0, 2) } }), /3 acts/);
});

test('addEntry, loadEntries and deleteEntry persist to storage', () => {
  const storage = memoryStorage();
  const first = addEntry(storage, { text: TEXT_ONE, analysis: makeEntry(TEXT_ONE).analysis, story: makeEntry(TEXT_ONE).story }, { id: 'dream-0001', date: '2026-01-01T08:00:00.000Z' });
  assert.equal(first.id, 'dream-0001');
  const raw = JSON.parse(storage.getItem(STORAGE_KEYS.entries));
  assert.equal(raw.length, 1);
  const loaded = loadEntries(storage);
  assert.equal(loaded.length, 1);
  assert.deepEqual(loaded[0], first);
  assert.equal(deleteEntry(storage, 'missing-id'), false);
  assert.equal(deleteEntry(storage, 'dream-0001'), true);
  assert.deepEqual(loadEntries(storage), []);
});

test('loadEntries tolerates corrupt storage and skips invalid rows', () => {
  assert.deepEqual(loadEntries(memoryStorage()), []);
  assert.deepEqual(loadEntries(memoryStorage({ [STORAGE_KEYS.entries]: '{not json' })), []);
  assert.deepEqual(loadEntries(memoryStorage({ [STORAGE_KEYS.entries]: '{"a":1}' })), []);
  const good = makeEntry(TEXT_ONE);
  const mixed = [good, { id: 'hacked', text: '<script>' }, null, { ...good, id: good.id, analysis: { ...good.analysis, mood: 99 } }];
  const loaded = loadEntries(memoryStorage({ [STORAGE_KEYS.entries]: JSON.stringify(mixed) }));
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, good.id);
});

test('storage write failures surface as friendly errors', () => {
  const failing = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); }, removeItem: () => {} };
  const good = makeEntry(TEXT_ONE);
  assert.throws(() => addEntry(failing, { text: good.text, analysis: good.analysis, story: good.story }), /Could not save/);
  assert.throws(() => saveSettings(failing, { provider: 'gemini', apiKey: 'test-key-123456' }), /Could not save/);
});

test('export includes all dreams, never settings or API keys', () => {
  const storage = memoryStorage();
  saveSettings(storage, { provider: 'gemini', apiKey: 'super-secret-key-123', language: 'hi' });
  const entry = makeEntry(TEXT_ONE);
  const good = entry;
  addEntry(storage, { text: good.text, analysis: good.analysis, story: good.story }, { id: good.id, date: good.date });
  const exported = exportData(storage, { now: new Date('2026-06-01T00:00:00.000Z') });
  const parsed = JSON.parse(exported);
  assert.equal(parsed.app, 'Sapna Studio');
  assert.equal(parsed.schemaVersion, 1);
  assert.equal(parsed.exportedAt, '2026-06-01T00:00:00.000Z');
  assert.equal(parsed.entries.length, 1);
  assert.deepEqual(parsed.entries[0], good);
  assert.ok(!exported.includes('super-secret-key-123'));
  assert.ok(!exported.includes('apiKey'));
  assert.ok(!Object.keys(parsed).includes('settings'));
});

test('validateImport accepts a JSON export round-trip', () => {
  const storage = memoryStorage();
  const entries = [makeEntry(TEXT_ONE), makeEntry('I was flying with my friend over the sea.')];
  for (const entry of entries) addEntry(storage, { text: entry.text, analysis: entry.analysis, story: entry.story }, { id: entry.id, date: entry.date });
  const text = exportData(storage);
  const result = validateImport(text);
  assert.equal(result.ok, true);
  assert.deepEqual(result.errors, []);
  assert.equal(result.entries.length, 2);
  assert.deepEqual(result.entries, entries);
  assert.equal(validateImport(JSON.parse(text)).ok, true);
  assert.equal(validateImport(validBackup([])).ok, true);
});

test('validateImport strictly rejects malformed backups', () => {
  const entry = validRawEntry();
  const cases = [
    ['not json', 'not valid JSON'],
    ['[]', 'object'],
    [JSON.stringify(validBackup([entry], { app: 'Other App' })), 'not a Sapna Studio backup'],
    [JSON.stringify(validBackup([entry], { schemaVersion: 2 })), 'version'],
    [JSON.stringify({ ...validBackup([entry]), extra: true }), 'unexpected field'],
    [JSON.stringify({ app: 'Sapna Studio', schemaVersion: 1, entries: [] }), 'exportedAt'],
    [JSON.stringify(validBackup([entry]).entries), 'object'],
    [JSON.stringify({ ...validBackup([entry]), exportedAt: 'yesterday' }), 'ISO-8601'],
    [JSON.stringify(validBackup('nope')), 'list']
  ];
  for (const [payload, pattern] of cases) {
    const result = validateImport(payload);
    assert.equal(result.ok, false, `should reject: ${String(payload).slice(0, 60)}`);
    assert.deepEqual(result.entries, []);
    assert.match(result.errors.join(' '), new RegExp(pattern, 'i'));
  }
});

test('validateImport rejects invalid entries with strict per-field checks', () => {
  const base = validRawEntry();
  const badEntries = [
    [{ ...base, text: 'x'.repeat(4001) }, /too long/],
    [{ ...base, text: '' }, /text/],
    [{ ...base, text: 123 }, /text must be text/],
    [{ ...base, id: 'bad id' }, /id is invalid/],
    [{ ...base, date: '2026-01-01' }, /ISO-8601/],
    [{ ...base, date: '2026-99-99T00:00:00.000Z' }, /real date/],
    [{ ...base, extra: 'field' }, /unexpected field/],
    [(() => { const { story, ...rest } = base; return rest; })(), /missing "story"/],
    [{ ...base, analysis: { ...base.analysis, mood: 1.5 } }, /mood/],
    [{ ...base, analysis: { ...base.analysis, mood: 'happy' } }, /mood/],
    [{ ...base, analysis: { ...base.analysis, moodLabel: 'Amazing' } }, /moodLabel/],
    [{ ...base, analysis: { ...base.analysis, version: 2 } }, /version/],
    [{ ...base, analysis: { ...base.analysis, wordCount: -1 } }, /wordCount/],
    [{ ...base, analysis: { ...base.analysis, wordCount: 1.5 } }, /whole number/],
    [{ ...base, analysis: { ...base.analysis, themes: [{ id: 'water', label: 'Water', count: 0 }] } }, /count/],
    [{ ...base, analysis: { ...base.analysis, themes: [{ id: 'Water!', label: 'Water', count: 1 }] } }, /id is invalid/],
    [{ ...base, analysis: { ...base.analysis, themes: [{ id: 'water', label: 'Water', count: 1, extra: 1 }] } }, /unexpected field/],
    [{ ...base, analysis: { ...base.analysis, symbols: Array.from({ length: 13 }, () => ({ term: 'river', count: 1, theme: 'water' })) } }, /too many/],
    [{ ...base, analysis: { ...base.analysis, setting: { id: 'water', label: 'Waterside' } } }, /missing "count"/],
    [{ ...base, story: { ...base.story, title: '' } }, /story.title/],
    [{ ...base, story: { ...base.story, engine: 'magic' } }, /engine/],
    [{ ...base, story: { ...base.story, language: 'fr' } }, /language/],
    [{ ...base, story: { ...base.story, acts: base.story.acts.slice(0, 2) } }, /3 acts/],
    [{ ...base, story: { ...base.story, acts: [base.story.acts[1], base.story.acts[0], base.story.acts[2]] } }, /beginning/],
    [{ ...base, story: { ...base.story, acts: base.story.acts.map((a) => ({ ...a, text: '   ' })) } }, /text/],
    [{ ...base, story: { ...base.story, title: 'T'.repeat(121) } }, /too long/]
  ];
  for (const [bad, pattern] of badEntries) {
    const result = validateImport(JSON.stringify(validBackup([bad])));
    assert.equal(result.ok, false, `should reject: ${JSON.stringify(bad).slice(0, 80)}`);
    assert.match(result.errors.join(' '), pattern);
    assert.match(result.errors[0], /^Dream 1:/);
  }
});

test('validateImport rejects duplicate ids and dangerous keys', () => {
  const entry = validRawEntry();
  const dup = validateImport(JSON.stringify(validBackup([entry, entry])));
  assert.equal(dup.ok, false);
  assert.match(dup.errors[0], /duplicate entry id/);
  const protoResult = validateImport(
    JSON.stringify(validBackup([entry])).replace('"exportedAt"', '"__proto__":{"polluted":true},"exportedAt"')
  );
  assert.equal(protoResult.ok, false);
  assert.match(protoResult.errors.join(' '), /unexpected field/);
  assert.equal({}.polluted, undefined);
  const badEntryJson = JSON.stringify(validBackup([entry])).replace(
    '"label":"Water"',
    '"label":"Water","__proto__":{"polluted":true}'
  );
  assert.ok(badEntryJson.includes('__proto__'));
  const nested = validateImport(badEntryJson);
  assert.equal(nested.ok, false);
  assert.match(nested.errors.join(' '), /unexpected field/);
  assert.equal({}.polluted, undefined);
});

test('importEntries merges, deduplicates, orders by date and refuses invalid files', () => {
  const storage = memoryStorage();
  const e1 = makeEntry('I was flying over a river.', { id: 'dream-0001', date: '2026-01-02T08:00:00.000Z' });
  const e2 = makeEntry('A dog ran through the forest.', { id: 'dream-0002', date: '2026-01-01T08:00:00.000Z' });
  const backup = exportDataFromEntries([e1, e2]);
  const first = importEntries(storage, backup);
  assert.equal(first.ok, true);
  assert.equal(first.imported, 2);
  assert.equal(first.skipped, 0);
  assert.deepEqual(loadEntries(storage).map((e) => e.id), ['dream-0002', 'dream-0001'], 'sorted by date ascending');

  const again = importEntries(storage, backup);
  assert.equal(again.ok, true);
  assert.equal(again.imported, 0);
  assert.equal(again.skipped, 2);
  assert.equal(loadEntries(storage).length, 2);

  const e3 = makeEntry('I saw a festival with lanterns.', { id: 'dream-0003', date: '2026-01-03T08:00:00.000Z' });
  const updated = { ...e1, text: 'I was flying over a calm sea with my father.' };
  const merged = importEntries(storage, exportDataFromEntries([updated, e3]));
  assert.equal(merged.ok, true);
  assert.equal(merged.imported, 2);
  const after = loadEntries(storage);
  assert.equal(after.length, 3);
  assert.equal(after.find((e) => e.id === 'dream-0001').text, updated.text);

  const before = JSON.stringify(loadEntries(storage));
  const rejected = importEntries(storage, JSON.stringify(validBackup([{ ...e3, analysis: { ...e3.analysis, mood: 42 } }])));
  assert.equal(rejected.ok, false);
  assert.ok(rejected.errors.length > 0);
  assert.equal(JSON.stringify(loadEntries(storage)), before, 'invalid import must not touch storage');
});

function exportDataFromEntries(entries) {
  const temp = memoryStorage();
  temp.setItem(STORAGE_KEYS.entries, JSON.stringify(entries));
  return exportData(temp, { now: new Date('2026-07-01T00:00:00.000Z') });
}

test('settings sanitize, persist locally and never leak into exports', () => {
  const storage = memoryStorage();
  assert.deepEqual(loadSettings(storage), DEFAULT_SETTINGS);
  const saved = saveSettings(storage, { provider: 'gemini', apiKey: '  test-key-123456  ', model: 'gemini-2.5-flash', language: 'kn' });
  assert.deepEqual(saved, { provider: 'gemini', apiKey: 'test-key-123456', model: 'gemini-2.5-flash', language: 'kn' });
  assert.deepEqual(loadSettings(storage), saved);
  const bad = sanitizeSettings({ provider: 'evil', apiKey: 'has space', model: '../bad', language: 'xx' });
  assert.deepEqual(bad, { provider: 'local', apiKey: '', model: '', language: 'en' });
  const forcedLocal = sanitizeSettings({ provider: 'local', apiKey: 'test-key-123456', model: 'gemini-2.5-flash', language: 'hi' });
  assert.equal(forcedLocal.apiKey, '');
  assert.equal(forcedLocal.model, '');
  assert.equal(forcedLocal.language, 'hi');
  const exported = exportData(storage);
  assert.ok(!exported.includes('test-key-123456'));
  assert.deepEqual(clearSettings(storage), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(storage), DEFAULT_SETTINGS);
  assert.deepEqual(loadSettings(memoryStorage({ [STORAGE_KEYS.settings]: 'broken{' })), DEFAULT_SETTINGS);
});

test('clearAllData removes every dream and setting from the device', () => {
  const storage = memoryStorage();
  const entry = makeEntry(TEXT_ONE);
  addEntry(storage, { text: entry.text, analysis: entry.analysis, story: entry.story }, { id: entry.id, date: entry.date });
  saveSettings(storage, { provider: 'anthropic', apiKey: 'sk-ant-test-123456', model: '', language: 'en' });
  assert.equal(loadEntries(storage).length, 1);
  clearAllData(storage);
  assert.deepEqual(loadEntries(storage), []);
  assert.deepEqual(loadSettings(storage), DEFAULT_SETTINGS);
  assert.equal(Object.keys(storage.dump()).length, 0);
  assert.equal(MAX_ENTRIES, 500);
});
