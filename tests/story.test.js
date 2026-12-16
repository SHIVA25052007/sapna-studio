import test from 'node:test';
import assert from 'node:assert/strict';
import { generateStory, weaveStory, storyToPlainText, toneForMood, titleCase, buildTitle } from '../js/story.js';
import { analyzeDream } from '../js/analyzer.js';
import { THEMES } from '../js/lexicon.js';
import * as D from '../js/story-data.js';

const DREAMS = [
  'I was walking beside a wide river at dusk when I found my mother standing on the old wooden bridge. She smiled and pointed at a paper boat drifting toward a forest. Suddenly I was flying above the trees, and I felt calm and amazed. Then the river rose and I was falling into warm water.',
  'I was late for my final exam and could not find my classroom. My best friend kept waving from the end of a long corridor, but every door I opened led to a dark forest. I felt anxious and worried, trapped in a hallway that kept growing.',
  'It was the night of a festival and I was dancing with my friends in the middle of the street. My sister and my grandmother were laughing, lanterns floated in the sky, and I felt joyful, loved and safe.',
  'A monster was chasing me through a dark prison and I was running until I woke up shaking.',
  'I was at the office and my boss kept turning every deadline into a train that left without me.',
  'I sat quietly and did nothing at all.'
];

test('generateStory is deterministic: same text, same story, every time', () => {
  for (const dream of DREAMS) {
    const first = generateStory(dream);
    const second = generateStory(dream);
    const analysis = analyzeDream(dream);
    const third = generateStory(dream, analysis);
    assert.deepEqual(first, second);
    assert.deepEqual(first, third);
  }
});

test('stories have a title and exactly three acts: Beginning, Turn, Waking', () => {
  for (const dream of DREAMS) {
    const story = generateStory(dream);
    assert.equal(typeof story.title, 'string');
    assert.ok(story.title.length > 0 && story.title.length <= 90);
    assert.equal(story.engine, 'local');
    assert.equal(story.language, 'en');
    assert.equal(story.acts.length, 3);
    assert.deepEqual(story.acts.map((a) => a.key), ['beginning', 'turn', 'waking']);
    assert.deepEqual(story.acts.map((a) => a.title), ['Beginning', 'Turn', 'Waking']);
    for (const act of story.acts) {
      assert.ok(act.text.length > 80, `${act.key} should be a real paragraph`);
      assert.ok(/[.!?]"?$/.test(act.text), `${act.key} should end with punctuation`);
      assert.ok(!/[{}]/.test(act.text), 'no unresolved template placeholders');
    }
  }
});

test('different dreams produce different stories and varied titles', () => {
  const stories = DREAMS.map((d) => generateStory(d));
  const uniqueBodies = new Set(stories.map((s) => JSON.stringify(s.acts)));
  assert.equal(uniqueBodies.size, DREAMS.length, 'each dream should yield its own story');
  const titles = stories.map((s) => s.title);
  assert.ok(new Set(titles).size >= 4, `expected varied titles, got ${titles.join(' | ')}`);
});

test('template choice varies across dreams that share the same theme', () => {
  const variants = new Set();
  for (let i = 0; i < 8; i += 1) {
    variants.add(JSON.stringify(generateStory(`I keep dreaming of a river near my home, version ${i}.`).acts));
  }
  assert.ok(variants.size >= 2, 'same-theme dreams should still vary templates');
});

test('story uses people and symbols drawn from the analysis', () => {
  const riverStory = generateStory(DREAMS[0]);
  assert.ok(DREAMS[0] && riverStory.acts.some((a) => /mother/i.test(a.text)), 'mother should appear in the story');
  const examStory = generateStory(DREAMS[1]);
  assert.ok(examStory.acts.some((a) => /closest friend/i.test(a.text)), 'friend should appear in the story');
  assert.ok(examStory.acts[0].text.includes('classroom') || examStory.acts[1].text.includes('classroom'));
});

test('mood drives tone-specific language', () => {
  assert.equal(toneForMood(1), 'bright');
  assert.equal(toneForMood(0.5), 'bright');
  assert.equal(toneForMood(0.2), 'warm');
  assert.equal(toneForMood(0), 'neutral');
  assert.equal(toneForMood(-0.3), 'uneasy');
  assert.equal(toneForMood(-0.9), 'heavy');

  const joyful = 'I felt happy, loved, safe and joyful while dancing at the festival with my family.';
  const heavy = 'I felt terrified, hopeless and heartbroken at the funeral, crying alone in the dark.';
  const joyfulAnalysis = analyzeDream(joyful);
  const heavyAnalysis = analyzeDream(heavy);
  assert.equal(toneForMood(joyfulAnalysis.mood), 'bright');
  assert.equal(toneForMood(heavyAnalysis.mood), 'heavy');
  const joyfulStory = generateStory(joyful, joyfulAnalysis);
  const heavyStory = generateStory(heavy, heavyAnalysis);
  const joyfulWaking = joyfulStory.acts[2].text;
  const heavyWaking = heavyStory.acts[2].text;
  assert.ok(
    [...D.WAKING_OPEN.bright, ...D.WAKING_REFLECT.bright].some((line) => joyfulWaking.includes(line)),
    'bright dream should use bright waking language'
  );
  assert.ok(
    [...D.WAKING_OPEN.heavy, ...D.WAKING_REFLECT.heavy].some((line) => heavyWaking.includes(line)),
    'heavy dream should use heavy waking language'
  );
  assert.notEqual(joyfulStory.title, heavyStory.title);
});

test('every theme can drive a story with no placeholder leaks', () => {
  for (const theme of THEMES) {
    const sample = theme.words.find((w) => /^[a-z]+$/.test(w)) || theme.words[0];
    const text = `In my dream I saw ${sample} again and again, and I felt calm.`;
    const analysis = analyzeDream(text);
    assert.ok(analysis.themes.length > 0, `sample for ${theme.id} should be detected`);
    const story = generateStory(text);
    const joined = story.title + ' ' + story.acts.map((a) => a.text).join(' ');
    assert.ok(!/[{}]/.test(joined), `placeholder leak for theme ${theme.id}`);
    assert.ok(story.acts.every((a) => a.text.length > 60));
  }
});

test('empty, gibberish and emotion-free dreams are handled gracefully', () => {
  for (const text of ['', '   ', 'qzxv blorf', 'I saw a river and a forest.']) {
    const story = generateStory(text);
    assert.equal(story.acts.length, 3);
    assert.ok(story.title.length > 0);
    assert.ok(story.acts.every((a) => a.text.length > 60));
    assert.ok(!/[{}]/.test(story.title + story.acts.map((a) => a.text).join(' ')));
  }
});

test('titleCase and buildTitle respect small words and available context', () => {
  assert.equal(titleCase('the restless river'), 'The Restless River');
  assert.equal(titleCase('river at the blue hour'), 'River at the Blue Hour');
  assert.equal(titleCase('of water and exam'), 'Of Water and Exam');
  assert.equal(titleCase('half-remembered night'), 'Half-Remembered Night');
  const story = generateStory('I was flying over a river with my father.');
  assert.equal(story.title, buildTitle('I was flying over a river with my father.', {
    tone: toneForMood(analyzeDream('I was flying over a river with my father.').mood),
    topTheme: analyzeDream('I was flying over a river with my father.').themes[0],
    topPerson: analyzeDream('I was flying over a river with my father.').people[0],
    symbolA: analyzeDream('I was flying over a river with my father.').symbols[0].term,
    symbolB: analyzeDream('I was flying over a river with my father.').symbols[1]?.term || null
  }));
});

test('storyToPlainText renders title and acts', () => {
  const story = generateStory(DREAMS[0]);
  const plain = storyToPlainText(story);
  assert.ok(plain.startsWith(story.title));
  for (const act of story.acts) {
    assert.ok(plain.includes(act.title));
    assert.ok(plain.includes(act.text));
  }
  assert.equal(storyToPlainText(null), '');
});

test('weaveStory stays local with no network when AI is not configured', async () => {
  let calls = 0;
  const fetchImpl = async () => { calls += 1; throw new Error('must not be called'); };
  const result = await weaveStory({ text: DREAMS[0], settings: { provider: 'local', apiKey: '', language: 'en' }, fetchImpl });
  assert.equal(calls, 0);
  assert.equal(result.aiAttempted, false);
  assert.equal(result.aiError, null);
  assert.deepEqual(result.story, generateStory(DREAMS[0]));
});

test('weaveStory uses AI when configured, in the requested language', async () => {
  const payload = {
    title: 'नदी का सपना',
    beginning: 'मैं नदी के किनारे खड़ी थी और मेरी माँ मुस्कुरा रही थी।',
    turn: 'तभी नदी उठी और मैं आकाश में उड़ने लगी।',
    waking: 'मैं जागी और मन में एक गहरी शांति थी।'
  };
  const fetchImpl = async () => ({ ok: true, status: 200, json: async () => ({ candidates: [{ content: { parts: [{ text: JSON.stringify(payload) }] } }] }) });
  const result = await weaveStory({
    text: DREAMS[0],
    settings: { provider: 'gemini', apiKey: 'test-key-123456', model: '', language: 'hi' },
    fetchImpl
  });
  assert.equal(result.aiAttempted, true);
  assert.equal(result.aiError, null);
  assert.equal(result.story.engine, 'ai');
  assert.equal(result.story.language, 'hi');
  assert.equal(result.story.title, payload.title);
  assert.deepEqual(result.story.acts.map((a) => a.title), ['शुरुआत', 'मोड़', 'जागरण']);
});

test('weaveStory falls back to the local engine on any AI error', async () => {
  const failingFetch = async () => ({ ok: false, status: 500, json: async () => ({ error: { message: 'server exploded' } }) });
  const result = await weaveStory({
    text: DREAMS[0],
    settings: { provider: 'anthropic', apiKey: 'test-key-123456', model: '', language: 'kn' },
    fetchImpl: failingFetch
  });
  assert.equal(result.aiAttempted, true);
  assert.match(result.aiError, /500/);
  assert.equal(result.story.engine, 'local');
  assert.deepEqual(result.story, generateStory(DREAMS[0]));

  const throwingFetch = async () => { throw new Error('offline'); };
  const second = await weaveStory({
    text: DREAMS[0],
    settings: { provider: 'gemini', apiKey: 'test-key-123456', model: '', language: 'en' },
    fetchImpl: throwingFetch
  });
  assert.equal(second.aiAttempted, true);
  assert.equal(second.story.engine, 'local');
  assert.ok(second.aiError.length > 0);
});
