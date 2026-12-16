// Sapna Studio — local-first storage, export and strict import validation.
// Pure logic with an injectable Storage (localStorage by default) so it is testable in Node.

import { MOOD_LABELS } from './lexicon.js';
import { AI_MODEL_PATTERN } from './ai.js';

export const APP_NAME = 'Sapna Studio';
export const SCHEMA_VERSION = 1;
export const STORAGE_KEYS = {
  entries: 'sapna-studio:entries:v1',
  settings: 'sapna-studio:settings:v1'
};
export const MAX_ENTRIES = 500;
export const MAX_IMPORT_BYTES = 2_000_000;

export const LIMITS = {
  id: 64,
  date: 40,
  text: 4000,
  title: 120,
  actTitle: 40,
  actText: 3000,
  label: 64,
  term: 40,
  groupId: 32,
  maxGroups: 24,
  maxSymbols: 12,
  maxWords: 100000,
  maxChars: 1000000,
  maxCount: 10000
};

export const ACT_KEYS = ['beginning', 'turn', 'waking'];
export const ENGINES = ['local', 'ai'];
export const LANGUAGES = ['en', 'hi', 'kn'];
export const PROVIDERS = ['local', 'gemini', 'anthropic'];

export const DEFAULT_SETTINGS = Object.freeze({ provider: 'local', apiKey: '', model: '', language: 'en' });

const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{5,63}$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/;
const GROUP_ID_RE = /^[a-z][a-z0-9-]{0,31}$/;
const ENTRY_KEYS = ['id', 'date', 'text', 'analysis', 'story'];
const ANALYSIS_KEYS = ['version', 'wordCount', 'charCount', 'themes', 'symbols', 'people', 'places', 'emotions', 'mood', 'moodLabel', 'setting'];
const STORY_KEYS = ['title', 'acts', 'engine', 'language'];
const ACT_KEYS_LIST = ['key', 'title', 'text'];
const SYMBOL_KEYS = ['term', 'count', 'theme'];
const SETTING_KEYS = ['id', 'label', 'count'];
const GROUP_KEYS = ['id', 'label', 'count'];
const ROOT_KEYS = ['app', 'schemaVersion', 'exportedAt', 'entries'];

function isPlainObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function fail(message) {
  throw new Error(message);
}

function checkKeys(obj, allowed, where) {
  if (!isPlainObject(obj)) fail(`${where} must be an object.`);
  for (const key of Object.keys(obj)) {
    if (!allowed.includes(key)) fail(`${where} has an unexpected field "${String(key).slice(0, 30)}".`);
  }
  for (const key of allowed) {
    if (!(key in obj)) fail(`${where} is missing "${key}".`);
  }
}

function cleanString(value, { name, max, min = 1, multiline = false, trim = true }) {
  if (typeof value !== 'string') fail(`${name} must be text.`);
  let text = value.replace(/\r\n?/g, '\n');
  text = multiline
    ? text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : text.replace(/[\u0000-\u001F\u007F]+/g, ' ').replace(/\s+/g, ' ');
  if (trim) text = text.trim();
  if (text.length < min) fail(`${name} is empty or too short.`);
  if (text.length > max) fail(`${name} is too long (limit ${max} characters).`);
  return text;
}

function checkInt(value, { name, min = 0, max }) {
  if (typeof value !== 'number' || !Number.isInteger(value)) fail(`${name} must be a whole number.`);
  if (value < min || value > max) fail(`${name} is out of range.`);
  return value;
}

function checkDate(value, name) {
  if (typeof value !== 'string' || !DATE_RE.test(value) || value.length > LIMITS.date) {
    fail(`${name} must be an ISO-8601 UTC date.`);
  }
  if (!Number.isFinite(Date.parse(value))) fail(`${name} is not a real date.`);
  return value;
}

function validateGroup(value, name, index) {
  const where = `${name}[${index}]`;
  checkKeys(value, GROUP_KEYS, where);
  if (typeof value.id !== 'string' || !GROUP_ID_RE.test(value.id)) fail(`${where}.id is invalid.`);
  const label = cleanString(value.label, { name: `${where}.label`, max: LIMITS.label });
  const count = checkInt(value.count, { name: `${where}.count`, min: 1, max: LIMITS.maxCount });
  return { id: value.id, label, count };
}

function validateGroupList(value, name, { maxItems = LIMITS.maxGroups, allowEmpty = true } = {}) {
  if (!Array.isArray(value)) fail(`${name} must be a list.`);
  if (!allowEmpty && value.length === 0) fail(`${name} cannot be empty.`);
  if (value.length > maxItems) fail(`${name} has too many items (limit ${maxItems}).`);
  return value.map((item, i) => validateGroup(item, name, i));
}

function validateSymbols(value) {
  if (!Array.isArray(value)) fail('analysis.symbols must be a list.');
  if (value.length > LIMITS.maxSymbols) fail(`analysis.symbols has too many items (limit ${LIMITS.maxSymbols}).`);
  return value.map((item, i) => {
    const where = `analysis.symbols[${i}]`;
    checkKeys(item, SYMBOL_KEYS, where);
    const term = cleanString(item.term, { name: `${where}.term`, max: LIMITS.term });
    const count = checkInt(item.count, { name: `${where}.count`, min: 1, max: LIMITS.maxCount });
    if (typeof item.theme !== 'string' || !GROUP_ID_RE.test(item.theme)) fail(`${where}.theme is invalid.`);
    return { term, count, theme: item.theme };
  });
}

function validateSetting(value) {
  checkKeys(value, SETTING_KEYS, 'analysis.setting');
  if (typeof value.id !== 'string' || !GROUP_ID_RE.test(value.id)) fail('analysis.setting.id is invalid.');
  const label = cleanString(value.label, { name: 'analysis.setting.label', max: LIMITS.label });
  const count = checkInt(value.count, { name: 'analysis.setting.count', min: 0, max: LIMITS.maxCount });
  return { id: value.id, label, count };
}

function validateAnalysis(value) {
  checkKeys(value, ANALYSIS_KEYS, 'analysis');
  if (value.version !== 1) fail('analysis.version must be 1.');
  const wordCount = checkInt(value.wordCount, { name: 'analysis.wordCount', min: 0, max: LIMITS.maxWords });
  const charCount = checkInt(value.charCount, { name: 'analysis.charCount', min: 0, max: LIMITS.maxChars });
  if (typeof value.mood !== 'number' || !Number.isFinite(value.mood) || value.mood < -1 || value.mood > 1) {
    fail('analysis.mood must be between -1 and 1.');
  }
  if (typeof value.moodLabel !== 'string' || !MOOD_LABELS.includes(value.moodLabel)) {
    fail('analysis.moodLabel is not recognized.');
  }
  return {
    version: 1,
    wordCount,
    charCount,
    themes: validateGroupList(value.themes, 'analysis.themes'),
    symbols: validateSymbols(value.symbols),
    people: validateGroupList(value.people, 'analysis.people'),
    places: validateGroupList(value.places, 'analysis.places'),
    emotions: validateGroupList(value.emotions, 'analysis.emotions'),
    mood: Math.round(value.mood * 100) / 100,
    moodLabel: value.moodLabel,
    setting: validateSetting(value.setting)
  };
}

function validateStory(value) {
  checkKeys(value, STORY_KEYS, 'story');
  const title = cleanString(value.title, { name: 'story.title', max: LIMITS.title });
  if (typeof value.engine !== 'string' || !ENGINES.includes(value.engine)) fail('story.engine must be "local" or "ai".');
  if (typeof value.language !== 'string' || !LANGUAGES.includes(value.language)) fail('story.language is not supported.');
  if (!Array.isArray(value.acts) || value.acts.length !== 3) fail('story.acts must contain exactly 3 acts.');
  const acts = value.acts.map((act, i) => {
    const where = `story.acts[${i}]`;
    checkKeys(act, ACT_KEYS_LIST, where);
    if (act.key !== ACT_KEYS[i]) fail(`${where}.key must be "${ACT_KEYS[i]}".`);
    return {
      key: act.key,
      title: cleanString(act.title, { name: `${where}.title`, max: LIMITS.actTitle }),
      text: cleanString(act.text, { name: `${where}.text`, max: LIMITS.actText, multiline: true })
    };
  });
  return { title, acts, engine: value.engine, language: value.language };
}

/** Strictly validate and rebuild a canonical entry. Throws on any invalid field. */
export function validateEntry(raw, { requireCanonical = true } = {}) {
  checkKeys(raw, ENTRY_KEYS, 'entry');
  if (typeof raw.id !== 'string' || !ID_RE.test(raw.id) || raw.id.length > LIMITS.id) fail('entry.id is invalid.');
  const date = checkDate(raw.date, 'entry.date');
  const text = cleanString(raw.text, { name: 'entry.text', max: LIMITS.text, multiline: true });
  const analysis = requireCanonical ? validateAnalysis(raw.analysis) : validateAnalysis(stripAnalysis(raw.analysis));
  const story = requireCanonical ? validateStory(raw.story) : validateStory(stripStory(raw.story));
  return { id: raw.id, date, text, analysis, story };
}

function stripGroup(group) {
  if (!isPlainObject(group)) return group;
  return { id: group.id, label: group.label, count: group.count };
}

// Internal data from analyzer/story carries extra informative fields (terms, valence).
// Storage keeps only the canonical subset.
function stripAnalysis(analysis) {
  if (!isPlainObject(analysis)) return analysis;
  return {
    version: analysis.version,
    wordCount: analysis.wordCount,
    charCount: analysis.charCount,
    themes: Array.isArray(analysis.themes) ? analysis.themes.map(stripGroup) : analysis.themes,
    symbols: Array.isArray(analysis.symbols)
      ? analysis.symbols.map((s) => (isPlainObject(s) ? { term: s.term, count: s.count, theme: s.theme } : s))
      : analysis.symbols,
    people: Array.isArray(analysis.people) ? analysis.people.map(stripGroup) : analysis.people,
    places: Array.isArray(analysis.places) ? analysis.places.map(stripGroup) : analysis.places,
    emotions: Array.isArray(analysis.emotions) ? analysis.emotions.map(stripGroup) : analysis.emotions,
    mood: analysis.mood,
    moodLabel: analysis.moodLabel,
    setting: isPlainObject(analysis.setting)
      ? { id: analysis.setting.id, label: analysis.setting.label, count: analysis.setting.count }
      : analysis.setting
  };
}

function stripStory(story) {
  if (!isPlainObject(story)) return story;
  return {
    title: story.title,
    acts: Array.isArray(story.acts)
      ? story.acts.map((a) => (isPlainObject(a) ? { key: a.key, title: a.title, text: a.text } : a))
      : story.acts,
    engine: story.engine,
    language: story.language
  };
}

function resolveStorage(storage) {
  if (storage) return storage;
  try {
    return globalThis.localStorage || null;
  } catch {
    return null;
  }
}

function readRaw(storage, key) {
  const store = resolveStorage(storage);
  if (!store) return null;
  try {
    return store.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(storage, key, value) {
  const store = resolveStorage(storage);
  if (!store) fail('This browser is blocking local storage, so nothing can be saved.');
  try {
    store.setItem(key, value);
  } catch {
    fail('Could not save to this browser\u2019s storage. It may be full or blocked (private mode).');
  }
}

export function createEntryId() {
  const cryptoObj = globalThis.crypto;
  if (cryptoObj && typeof cryptoObj.randomUUID === 'function') return `d-${cryptoObj.randomUUID()}`;
  const a = Math.random().toString(36).slice(2, 12);
  const b = Math.random().toString(36).slice(2, 8);
  return `d-${Date.now().toString(36)}-${a}${b}`;
}

/** Create a canonical, DOM-free safe entry from raw dream data. */
export function createEntry({ text, analysis, story, id, date } = {}) {
  const raw = {
    id: id === undefined ? createEntryId() : id,
    date: date === undefined ? new Date().toISOString() : date,
    text,
    analysis,
    story
  };
  return validateEntry(
    {
      id: raw.id,
      date: raw.date,
      text: raw.text,
      analysis: stripAnalysis(raw.analysis),
      story: stripStory(raw.story)
    },
    { requireCanonical: true }
  );
}

export function loadEntries(storage) {
  const raw = readRaw(storage, STORAGE_KEYS.entries);
  if (!raw) return [];
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];
  const entries = [];
  for (const item of parsed.slice(0, MAX_ENTRIES)) {
    try {
      entries.push(validateEntry(item));
    } catch {
      // Skip corrupt or hand-edited rows instead of breaking the whole journal.
    }
  }
  return entries;
}

function persistEntries(storage, entries) {
  writeRaw(storage, STORAGE_KEYS.entries, JSON.stringify(entries));
}

export function addEntry(storage, data, options = {}) {
  const store = resolveStorage(storage);
  const entries = loadEntries(store);
  if (entries.length >= MAX_ENTRIES) {
    fail(`Your journal is full (${MAX_ENTRIES} dreams). Export it, then delete a few dreams to add more.`);
  }
  const entry = createEntry({
    text: data && data.text,
    analysis: data && data.analysis,
    story: data && data.story,
    id: options.id,
    date: options.date
  });
  entries.push(entry);
  persistEntries(store, entries);
  return entry;
}

export function deleteEntry(storage, id) {
  const store = resolveStorage(storage);
  const entries = loadEntries(store);
  const next = entries.filter((entry) => entry.id !== id);
  if (next.length === entries.length) return false;
  persistEntries(store, next);
  return true;
}

/** Serialize every saved dream. Settings and API keys are never exported. */
export function exportData(storage, { now = new Date() } = {}) {
  const entries = loadEntries(storage);
  return JSON.stringify(
    { app: APP_NAME, schemaVersion: SCHEMA_VERSION, exportedAt: now.toISOString(), entries },
    null,
    2
  );
}

/**
 * Strictly validate an exported journal file (JSON string or object).
 * Never throws; returns { ok, entries, errors }.
 */
export function validateImport(payload) {
  const errors = [];
  const failed = (messages) => ({ ok: false, entries: [], errors: messages });
  let data = payload;
  if (typeof payload === 'string') {
    if (payload.length > MAX_IMPORT_BYTES) return failed(['That file is too large to be a Sapna Studio backup.']);
    try {
      data = JSON.parse(payload);
    } catch {
      return failed(['That file is not valid JSON.']);
    }
  }
  if (!isPlainObject(data)) return failed(['Backup must be a JSON object.']);
  try {
    checkKeys(data, ROOT_KEYS, 'Backup');
  } catch (error) {
    return failed([error.message]);
  }
  if (data.app !== APP_NAME) return failed(['This file is not a Sapna Studio backup.']);
  if (data.schemaVersion !== SCHEMA_VERSION) return failed([`Unsupported backup version (expected ${SCHEMA_VERSION}).`]);
  try {
    checkDate(data.exportedAt, 'exportedAt');
  } catch (error) {
    return failed([error.message]);
  }
  if (!Array.isArray(data.entries)) return failed(['Backup "entries" must be a list.']);
  if (data.entries.length > MAX_ENTRIES) return failed([`Backup contains too many dreams (limit ${MAX_ENTRIES}).`]);

  const entries = [];
  const seenIds = new Set();
  data.entries.forEach((raw, index) => {
    try {
      const entry = validateEntry(raw);
      if (seenIds.has(entry.id)) fail('duplicate entry id.');
      seenIds.add(entry.id);
      entries.push(entry);
    } catch (error) {
      if (errors.length < 10) errors.push(`Dream ${index + 1}: ${error.message}`);
    }
  });
  if (errors.length > 0) return failed(errors);
  return { ok: true, entries, errors: [] };
}

/** Validate then merge an import into local storage. Deduplicates identical ids. */
export function importEntries(storage, payload) {
  const store = resolveStorage(storage);
  const existing = loadEntries(store);
  const validation = validateImport(payload);
  if (!validation.ok) {
    return { ok: false, imported: 0, skipped: 0, entries: existing, errors: validation.errors };
  }
  const merged = existing.slice();
  const indexById = new Map(merged.map((entry, i) => [entry.id, i]));
  let imported = 0;
  let skipped = 0;
  for (const incoming of validation.entries) {
    if (indexById.has(incoming.id)) {
      const at = indexById.get(incoming.id);
      if (JSON.stringify(merged[at]) === JSON.stringify(incoming)) {
        skipped += 1;
      } else {
        merged[at] = incoming;
        imported += 1;
      }
    } else {
      indexById.set(incoming.id, merged.length);
      merged.push(incoming);
      imported += 1;
    }
  }
  if (merged.length > MAX_ENTRIES) {
    return {
      ok: false, imported: 0, skipped: 0, entries: existing,
      errors: [`Importing would exceed the limit of ${MAX_ENTRIES} dreams. Delete a few dreams first.`]
    };
  }
  // Keep journal order chronological (oldest → newest); stable for equal dates.
  merged.sort((a, b) => Date.parse(a.date) - Date.parse(b.date));
  try {
    persistEntries(store, merged);
  } catch (error) {
    return { ok: false, imported: 0, skipped: 0, entries: existing, errors: [error.message] };
  }
  return { ok: true, imported, skipped, entries: merged, errors: [] };
}

// ---------------------------------------------------------------------------
// Settings (AI mode + language). Stored separately and never exported.
// ---------------------------------------------------------------------------

export function sanitizeSettings(raw) {
  const base = { ...DEFAULT_SETTINGS };
  if (!isPlainObject(raw)) return base;
  if (PROVIDERS.includes(raw.provider)) base.provider = raw.provider;
  if (typeof raw.apiKey === 'string') {
    const key = raw.apiKey.trim();
    if (key.length <= 300 && !/[\s\u0000-\u001F\u007F]/.test(key)) base.apiKey = key;
  }
  if (typeof raw.model === 'string') {
    const model = raw.model.trim();
    if (model && AI_MODEL_PATTERN.test(model)) base.model = model;
  }
  if (LANGUAGES.includes(raw.language)) base.language = raw.language;
  if (base.provider === 'local') base.apiKey = '';
  if (base.provider === 'local') base.model = '';
  return base;
}

export function loadSettings(storage) {
  const raw = readRaw(storage, STORAGE_KEYS.settings);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(storage, settings) {
  const clean = sanitizeSettings(settings);
  writeRaw(storage, STORAGE_KEYS.settings, JSON.stringify(clean));
  return clean;
}

export function clearSettings(storage) {
  const store = resolveStorage(storage);
  if (store) {
    try { store.removeItem(STORAGE_KEYS.settings); } catch { /* ignore */ }
  }
  return { ...DEFAULT_SETTINGS };
}

/** Remove every dream and all settings (including any saved API key). */
export function clearAllData(storage) {
  const store = resolveStorage(storage);
  if (!store) return;
  for (const key of Object.values(STORAGE_KEYS)) {
    try { store.removeItem(key); } catch { /* ignore */ }
  }
}
