import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePatterns, buildMoodChart, topGroups, UNLOCK_AT, RECENT_WINDOW
} from '../js/patterns.js';
import { makeEntry } from './helpers.js';

const WATER_TEXTS = [
  'I swam in a river with my mother.',
  'A calm river ran past my mother’s house.',
  'My mother and I sat beside the sea and watched the waves.',
  'Rain fell on the lake while my mother smiled.'
];
const DRY_TEXTS = [
  'I was flying above the clouds with my friend.',
  'A white bird flew over the city while I laughed.',
  'I was flying and floating through the sky, happy and free.'
];

function waterAndDryEntries() {
  return WATER_TEXTS.concat(DRY_TEXTS).map((text) => makeEntry(text));
}

test('insights stay locked until 3 dreams are saved', () => {
  assert.equal(UNLOCK_AT, 3);
  assert.equal(computePatterns([]).locked, true);
  assert.equal(computePatterns([]).remaining, 3);
  const one = computePatterns([makeEntry(WATER_TEXTS[0])]);
  assert.equal(one.locked, true);
  assert.equal(one.remaining, 2);
  assert.equal(one.count, 1);
  const two = computePatterns([makeEntry(WATER_TEXTS[0]), makeEntry(DRY_TEXTS[0])]);
  assert.equal(two.locked, true);
  assert.equal(two.remaining, 1);
  const three = computePatterns([makeEntry(WATER_TEXTS[0]), makeEntry(DRY_TEXTS[0]), makeEntry(WATER_TEXTS[1])]);
  assert.equal(three.locked, false);
  assert.equal(three.remaining, 0);
  assert.equal(three.progress, 1);
});

test('share sentence lists the top theme across the last 7 dreams', () => {
  const entries = waterAndDryEntries();
  const p = computePatterns(entries);
  assert.equal(RECENT_WINDOW, 7);
  assert.equal(p.locked, false);
  assert.equal(p.windowSize, 7);
  assert.equal(p.themes[0].id, 'water');
  assert.equal(p.themes[0].count, 4);
  assert.equal(p.themes[0].share, 57);
  assert.ok(p.insights.includes('Water appeared in 4 of your last 7 dreams.'), p.insights.join(' '));
  assert.ok(p.insights.includes('Mother appeared in 4 of your last 7 dreams.'), p.insights.join(' '));
});

test('counts are per dream, not per mention, and top lists are sorted', () => {
  const entries = [
    makeEntry('river river river water water ocean ocean ocean ocean sea.'),
    makeEntry('I flew in the sky with my friend and my sister.'),
    makeEntry('My friend and my mother stood by the river and laughed.'),
    makeEntry('I was flying with my friend and my brother.')
  ];
  const p = computePatterns(entries);
  assert.equal(p.themes.find((t) => t.id === 'water').count, 2, 'river mentioned many times still counts as 2 dreams');
  assert.equal(p.themes.find((t) => t.id === 'flying').count, 2);
  for (const list of [p.themes, p.people, p.places, p.emotions]) {
    for (let i = 1; i < list.length; i += 1) {
      assert.ok(list[i - 1].count >= list[i].count, 'lists must be sorted by count descending');
      if (list[i - 1].count === list[i].count) {
        assert.ok(list[i - 1].label.localeCompare(list[i].label) <= 0, 'ties sorted alphabetically');
      }
    }
    assert.ok(list.every((g) => typeof g.share === 'number' && g.share >= 0 && g.share <= 100));
  }
  assert.equal(p.people[0].id, 'friend');
  assert.equal(p.people[0].count, 3);
  assert.ok(p.places.length >= 1);
  assert.ok(p.emotions.some((e) => e.id === 'joy'));
});

test('topGroups is pure, does not mutate input and respects the limit', () => {
  const entries = waterAndDryEntries();
  const snapshot = JSON.stringify(entries);
  const top = topGroups(entries, 'themes', 1);
  assert.equal(top.length, 1);
  assert.equal(top[0].id, 'water');
  assert.equal(JSON.stringify(entries), snapshot);
  assert.equal(topGroups([], 'themes', 3).length, 0);
});

test('the sentence window only looks at the most recent 7 dreams', () => {
  const entries = [
    'I swam in a river.', 'I swam in a river.',
    'I was flying above the clouds.', 'I was flying above the clouds.', 'I was flying above the clouds.',
    'I was flying above the clouds.', 'I was flying above the clouds.', 'I was flying above the clouds.',
    'I was flying above the clouds.'
  ].map((text) => makeEntry(text));
  const p = computePatterns(entries);
  assert.equal(p.windowSize, 7);
  assert.ok(p.insights.includes('Flying appeared in 7 of your last 7 dreams.'), p.insights.join(' '));
  assert.ok(!p.insights.some((s) => s.startsWith('Water ')), 'water only appears outside the last 7 dreams');
  assert.equal(p.themes.find((t) => t.id === 'flying').count, 7);
  assert.equal(p.themes.find((t) => t.id === 'water').count, 2);
});

test('shorter journals use their actual size in sentences', () => {
  const entries = ['I saw a dog in the park.', 'A dog chased a cat in the garden.', 'My dog and I walked home.'].map((t) => makeEntry(t));
  const p = computePatterns(entries);
  assert.equal(p.windowSize, 3);
  assert.ok(p.insights.includes('Animals appeared in 3 of your last 3 dreams.'), p.insights.join(' '));
  assert.ok(p.insights[0].endsWith('dreams.'));
});

test('entries are ordered chronologically by date even when passed shuffled', () => {
  const a = makeEntry('I was terrified and sad in a dark forest.', { date: '2026-02-01T08:00:00.000Z' });
  const b = makeEntry('I was happy and joyful at a festival.', { date: '2026-02-02T08:00:00.000Z' });
  const c = makeEntry('I was calm and peaceful by the river.', { date: '2026-02-03T08:00:00.000Z' });
  const d = makeEntry('I felt happy, loved and safe at home.', { date: '2026-02-04T08:00:00.000Z' });
  const p = computePatterns([d, b, a, c]);
  assert.deepEqual(p.moodSeries.map((m) => m.date), [a.date, b.date, c.date, d.date]);
  assert.equal(p.moodTrend, 'brighter');
  assert.ok(p.moodDelta > 0.12);
  assert.ok(p.insights.includes('Your dreams have felt brighter lately.'));
  const reversed = computePatterns([a, b, c, d].reverse().map((entry, i) => ({ ...entry, date: [`2026-03-04T08:00:00.000Z`, `2026-03-01T08:00:00.000Z`, `2026-03-03T08:00:00.000Z`, `2026-03-02T08:00:00.000Z`][i] })));
  assert.ok(['steady', 'brighter', 'heavier'].includes(reversed.moodTrend));
});

test('heavier recent moods are reported with a gentle sentence', () => {
  const entries = [
    makeEntry('I was joyful, loved and safe at the celebration.', { date: '2026-03-01T08:00:00.000Z' }),
    makeEntry('I was happy and calm by the river.', { date: '2026-03-02T08:00:00.000Z' }),
    makeEntry('I felt terrified, hopeless and alone in the dark.', { date: '2026-03-03T08:00:00.000Z' }),
    makeEntry('I felt anxious, afraid and heartbroken.', { date: '2026-03-04T08:00:00.000Z' })
  ];
  const p = computePatterns(entries);
  assert.equal(p.moodTrend, 'heavier');
  assert.ok(p.moodDelta < -0.12);
  assert.ok(p.insights.includes('Your dreams have felt heavier lately — be gentle with yourself.'));
  assert.equal(typeof p.moodAverage, 'number');
  assert.ok(p.moodAverage >= -1 && p.moodAverage <= 1);
});

test('steady moods and sparse analyses still produce friendly insights', () => {
  const steady = ['I felt calm by the river.', 'I felt calm in the forest.', 'I felt calm at home.'].map((t) => makeEntry(t));
  const p = computePatterns(steady);
  assert.equal(p.moodTrend, 'steady');
  assert.ok(p.insights.includes('Your dream moods have been fairly steady lately.'));
  assert.ok(p.insights.every((s) => !/appeared in 0 /.test(s)));

  const empty = computePatterns([]);
  assert.deepEqual(empty.moodSeries, []);
  assert.equal(empty.moodAverage, null);
  assert.equal(empty.locked, true);
  assert.ok(empty.insights.length >= 1);
  assert.ok(empty.insights[0].length > 10);

  const unknownOnly = [1, 2, 3].map((i) => makeEntry(`qzxv blorf number ${i}`, { date: `2026-04-0${i}T08:00:00.000Z` }));
  const p2 = computePatterns(unknownOnly);
  assert.equal(p2.locked, false);
  assert.ok(p2.insights.some((s) => /steady|first dream/.test(s)));
});

test('buildMoodChart maps moods to SVG geometry deterministically', () => {
  const empty = buildMoodChart([]);
  assert.deepEqual(empty.points, []);
  assert.equal(empty.linePath, '');
  assert.equal(empty.areaPath, '');

  const series = [
    { id: 'a', date: '2026-01-01T00:00:00.000Z', mood: 1, label: 'Radiant' },
    { id: 'b', date: '2026-01-02T00:00:00.000Z', mood: 0, label: 'Mixed' },
    { id: 'c', date: '2026-01-03T00:00:00.000Z', mood: -1, label: 'Heavy' }
  ];
  const chart = buildMoodChart(series, { width: 600, height: 200 });
  assert.equal(chart.points.length, 3);
  assert.equal(chart.points[0].y, chart.plot.top);
  assert.equal(chart.points[1].y, chart.zeroY);
  assert.equal(chart.points[2].y, chart.plot.bottom);
  assert.equal(chart.points[0].x, chart.plot.left);
  assert.equal(chart.points[2].x, chart.plot.right);
  assert.ok(chart.points[0].x < chart.points[1].x && chart.points[1].x < chart.points[2].x);
  assert.equal(chart.baselineY, chart.plot.bottom);
  assert.ok(chart.linePath.startsWith('M'));
  assert.equal((chart.linePath.match(/L/g) || []).length, 2);
  assert.ok(chart.areaPath.endsWith('Z'));
  assert.equal(chart.ticks.length, 5);
  assert.ok(chart.ticks[0].y < chart.ticks[4].y);

  const single = buildMoodChart([{ id: 'x', date: '2026-01-01T00:00:00.000Z', mood: 0.4 }]);
  assert.equal(single.points.length, 1);
  assert.equal(single.points[0].x, single.plot.left + single.plot.width / 2);
  assert.ok(single.areaPath.endsWith('Z'));

  const clamped = buildMoodChart([{ mood: 9 }, { mood: -9 }]);
  assert.equal(clamped.points[0].y, clamped.plot.top);
  assert.equal(clamped.points[1].y, clamped.plot.bottom);
  const again = buildMoodChart(series, { width: 600, height: 200 });
  assert.deepEqual(chart, again);
});
