import test from 'node:test';
import assert from 'node:assert/strict';
import { analyzeDream, hashString, normalizeText, describeAnalysis } from '../js/analyzer.js';
import {
  THEMES, PEOPLE, PLACES, EMOTIONS, MOOD_LABELS, LEXICON_VERSION,
  countLexiconTerms, moodLabelFor
} from '../js/lexicon.js';

const RIVER_DREAM = 'I was walking beside a wide river at dusk when I found my mother standing on the old wooden bridge. '
  + 'She smiled and pointed at a paper boat drifting toward a forest. Suddenly I was flying above the trees, and I felt calm and amazed. '
  + 'Then the river rose and I was falling into warm water.';

const EXAM_DREAM = 'I was late for my final exam and could not find my classroom. My best friend kept waving from the end of a long corridor, '
  + 'but every door I opened led to a dark forest. I felt anxious and worried, trapped in a hallway that kept growing.';

const FESTIVAL_DREAM = 'It was the night of a festival and I was dancing with my friends in the middle of the street. '
  + 'My sister and my grandmother were laughing, lanterns floated in the sky, and I felt joyful, loved and safe.';

test('lexicon contains well over 80 dream terms across the required themes', () => {
  const total = countLexiconTerms();
  assert.ok(total >= 80, `expected at least 80 lexicon terms, got ${total}`);
  const ids = THEMES.map((t) => t.id);
  for (const required of ['water', 'flying', 'falling', 'school', 'exam', 'home', 'forest', 'road', 'animals']) {
    assert.ok(ids.includes(required), `missing theme ${required}`);
  }
  assert.ok(PEOPLE.length >= 8, 'people lexicon should cover family and friends');
  assert.ok(PLACES.length >= 8, 'place lexicon should cover settings');
  assert.ok(EMOTIONS.length >= 8, 'emotion lexicon should cover a range of feelings');
});

test('lexicon has no duplicate words inside the same category', () => {
  for (const [name, list] of [['themes', THEMES], ['people', PEOPLE], ['places', PLACES], ['emotions', EMOTIONS]]) {
    const defs = list.map((entry) => entry.words);
    for (const def of defs) {
      assert.equal(new Set(def).size, def.length, `duplicate word in ${name} group`);
    }
    const seen = new Set();
    for (const def of defs) {
      for (const word of def) {
        assert.ok(!seen.has(word), `word "${word}" appears in two ${name} groups`);
        seen.add(word);
      }
    }
  }
});

test('analyzeDream extracts themes, symbols, people, places, emotions, mood and setting', () => {
  const a = analyzeDream(RIVER_DREAM);
  assert.equal(a.version, LEXICON_VERSION);
  assert.equal(a.themes[0].id, 'water');
  const themeIds = a.themes.map((t) => t.id);
  for (const id of ['water', 'forest', 'flying', 'falling', 'road']) {
    assert.ok(themeIds.includes(id), `expected theme ${id}, got ${themeIds.join(', ')}`);
  }
  const river = a.symbols.find((s) => s.term === 'river');
  assert.ok(river, 'river should be a symbol');
  assert.equal(river.count, 2);
  assert.equal(river.theme, 'water');
  assert.equal(a.people[0].id, 'mother');
  assert.equal(a.places[0].id, 'water');
  assert.equal(a.setting.id, 'water');
  assert.ok(a.emotions.some((e) => e.id === 'joy'));
  assert.ok(a.emotions.some((e) => e.id === 'calm'));
  assert.ok(a.emotions.some((e) => e.id === 'wonder'));
  assert.ok(a.mood > 0.2 && a.mood <= 1);
  assert.equal(a.moodLabel, moodLabelFor(a.mood));
  assert.ok(a.wordCount > 40);
  assert.equal(a.charCount, RIVER_DREAM.trim().length);
});

test('analyzeDream is deterministic and does not mutate its input', () => {
  const first = analyzeDream(RIVER_DREAM);
  const second = analyzeDream(RIVER_DREAM);
  assert.deepEqual(first, second);
  const frozen = JSON.stringify(first);
  analyzeDream(RIVER_DREAM);
  assert.equal(JSON.stringify(first), frozen, 'previous result must not be mutated');
  assert.equal(hashString(RIVER_DREAM), hashString(RIVER_DREAM));
  assert.notEqual(hashString('a'), hashString('b'));
});

test('mood score reflects emotional valence of the dream', () => {
  const anxious = analyzeDream(EXAM_DREAM);
  assert.ok(anxious.mood < -0.5, `anxious dream should be negative, got ${anxious.mood}`);
  assert.ok(['Uneasy', 'Heavy'].includes(anxious.moodLabel));
  const joyful = analyzeDream(FESTIVAL_DREAM);
  assert.ok(joyful.mood > 0.5, `joyful dream should be positive, got ${joyful.mood}`);
  assert.ok(['Warm', 'Radiant'].includes(joyful.moodLabel));
  for (const sample of [RIVER_DREAM, EXAM_DREAM, FESTIVAL_DREAM, '', 'nothing familiar here']) {
    const { mood } = analyzeDream(sample);
    assert.ok(mood >= -1 && mood <= 1, 'mood must be clamped to [-1, 1]');
    assert.ok(MOOD_LABELS.includes(analyzeDream(sample).moodLabel));
  }
});

test('emotion words are weighted by the mood formula', () => {
  const happy = analyzeDream('I felt happy and happy and happy.');
  const mixed = analyzeDream('I felt happy, then terrified, terrified, terrified, terrified, terrified.');
  assert.ok(happy.mood > 0.8);
  assert.ok(mixed.mood < -0.5);
  assert.equal(analyzeDream('I felt worried.').mood, -0.8);
});

test('dreams without emotion words fall back to a gentle theme prior', () => {
  const chased = analyzeDream('A monster was chasing me through a dark prison and I was running.');
  assert.equal(chased.emotions.length, 0);
  assert.ok(chased.mood < 0, 'chase theme should lean negative');
  assert.ok(chased.mood > -0.6, 'prior should be gentle, not extreme');
  const festival = analyzeDream('We celebrated a wedding with lamps, sweets and music.');
  assert.equal(festival.emotions.length, 0);
  assert.ok(festival.mood > 0, 'celebration theme should lean positive');
});

test('setting is chosen by strongest place, with earliest mention breaking ties', () => {
  assert.equal(analyzeDream(EXAM_DREAM).setting.id, 'school');
  assert.equal(analyzeDream(FESTIVAL_DREAM).setting.id, 'road');
  assert.equal(analyzeDream('I walked through a forest and past a house.').setting.id, 'forest');
  assert.equal(analyzeDream('I walked past a house and into a forest.').setting.id, 'home');
  const unknown = analyzeDream('The colours were loud and the shapes kept humming.');
  assert.equal(unknown.setting.id, 'unknown');
  assert.equal(unknown.setting.count, 0);
});

test('word boundaries stop false positives across lexicon words', () => {
  const trained = analyzeDream('I trained a dog to sit.');
  assert.deepEqual(trained.themes.map((t) => t.id), ['animals']);
  const seashore = analyzeDream('The seashore was quiet.');
  assert.equal(seashore.themes.length, 0, 'seashore must not match sea');
  const raining = analyzeDream('My dog sat in the rain.');
  assert.deepEqual(raining.themes.map((t) => t.id).sort(), ['animals', 'water']);
});

test('multi-word phrases and Devanagari / Kannada terms are recognized', () => {
  const phrase = analyzeDream('I lost my hall ticket before the exam.');
  assert.ok(phrase.themes.some((t) => t.id === 'exam'));
  const hindi = analyzeDream('मैंने सपने में नदी और माँ को देखा, बहुत खुशी हुई।');
  assert.ok(hindi.themes.some((t) => t.id === 'water'));
  assert.ok(hindi.people.some((p) => p.id === 'mother'));
  assert.ok(hindi.emotions.some((e) => e.id === 'joy'));
  const kannada = analyzeDream('ನಾನು ಕನಸಿನಲ್ಲಿ ನದಿ ಮತ್ತು ನಾಯಿ ನೋಡಿದೆ, ತುಂಬಾ ಸಂತೋಷ');
  assert.ok(kannada.themes.some((t) => t.id === 'water'));
  assert.ok(kannada.themes.some((t) => t.id === 'animals'));
  assert.ok(kannada.emotions.some((e) => e.id === 'joy'));
  assert.equal(normalizeText('  Hello\t WORLD  '), 'hello world');
});

test('empty or unfamiliar dreams return a safe neutral analysis', () => {
  for (const text of ['', '   \n\t ', 'qzxv blorf']) {
    const a = analyzeDream(text);
    assert.deepEqual(a.themes, []);
    assert.deepEqual(a.symbols, []);
    assert.deepEqual(a.people, []);
    assert.deepEqual(a.emotions, []);
    assert.equal(a.mood, 0);
    assert.equal(a.moodLabel, 'Mixed');
    assert.equal(a.setting.id, 'unknown');
  }
  const empty = analyzeDream('');
  assert.equal(empty.wordCount, 0);
  assert.equal(empty.charCount, 0);
});

test('analyzeDream rejects non-string input and describeAnalysis is safe', () => {
  assert.throws(() => analyzeDream(null), TypeError);
  assert.throws(() => analyzeDream(42), TypeError);
  assert.equal(describeAnalysis(null), '');
  const summary = describeAnalysis(analyzeDream(RIVER_DREAM));
  assert.match(summary, /Themes: Water/);
  assert.match(summary, /Mood: /);
});

test('groups are sorted by count and lists are capped', () => {
  const a = analyzeDream('rain rain rain rain river river sea dog dog dog dog cat bird');
  assert.equal(a.themes[0].id, 'water');
  assert.equal(a.themes[1].id, 'animals');
  assert.ok(a.themes[0].count >= a.themes[1].count);
  assert.ok(a.symbols.length <= 12);
  assert.ok(a.symbols[0].count >= a.symbols[a.symbols.length - 1].count);
  assert.ok(a.emotions.every((e) => typeof e.valence === 'number'));
});

test('mood label thresholds cover the full range', () => {
  assert.equal(moodLabelFor(-1), 'Heavy');
  assert.equal(moodLabelFor(-0.5), 'Uneasy');
  assert.equal(moodLabelFor(-0.14), 'Mixed');
  assert.equal(moodLabelFor(0), 'Mixed');
  assert.equal(moodLabelFor(0.15), 'Warm');
  assert.equal(moodLabelFor(0.5), 'Radiant');
  assert.equal(moodLabelFor(1), 'Radiant');
});
