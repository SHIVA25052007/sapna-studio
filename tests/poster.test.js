import test from 'node:test';
import assert from 'node:assert/strict';
import {
  POSTER_WIDTH, POSTER_HEIGHT, moodSkyPalette, celestialKind, accentFor, buildExcerpt,
  posterFilename, mixHex, rgba, renderPoster, clampMood
} from '../js/poster.js';
import { MOTIF_THEMES } from '../js/poster-motifs.js';
import { THEMES, PLACES } from '../js/lexicon.js';
import { generateStory } from '../js/story.js';
import { analyzeDream } from '../js/analyzer.js';

const STORY = generateStory('I was flying over a river with my mother.');
const ANALYSIS = analyzeDream('I was flying over a river with my mother.');

test('poster is 1080x1350 and the sky palette respects mood', () => {
  assert.equal(POSTER_WIDTH, 1080);
  assert.equal(POSTER_HEIGHT, 1350);
  const heavy = moodSkyPalette(-1);
  const mixed = moodSkyPalette(0);
  const radiant = moodSkyPalette(1);
  for (const palette of [heavy, mixed, radiant, moodSkyPalette(9), moodSkyPalette('oops')]) {
    assert.equal(palette.length, 5);
    for (const color of palette) assert.match(color, /^#[0-9a-f]{6}$/);
  }
  assert.deepEqual(moodSkyPalette(0.5), moodSkyPalette(0.5));
  assert.notDeepEqual(heavy, radiant);
  assert.notDeepEqual(heavy, mixed);
  assert.equal(clampMood(5), 1);
  assert.equal(clampMood(-5), -1);
  assert.equal(clampMood(undefined), 0);
  // Radiant sky ends in warm light; heavy sky stays dark.
  const luma = (hex) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16);
  assert.ok(luma(radiant[4]) > luma(heavy[4]) + 300);
});

test('sun appears for bright moods and moon for heavy or mixed moods', () => {
  assert.equal(celestialKind(1), 'sun');
  assert.equal(celestialKind(0.2), 'sun');
  assert.equal(celestialKind(0.19), 'moon');
  assert.equal(celestialKind(-1), 'moon');
  assert.equal(accentFor(-0.8), '#5ED3C8');
  assert.equal(accentFor(0), '#C9C2FF');
  assert.equal(accentFor(0.8), '#F6C47B');
  assert.equal(mixHex('#000000', '#ffffff', 0.5), '#808080');
  assert.equal(rgba('#0B1026', 0.5), 'rgba(11,16,38,0.5)');
});

test('buildExcerpt produces a short, clean, deterministic excerpt', () => {
  const excerpt = buildExcerpt(STORY, 170);
  assert.ok(excerpt.length > 20 && excerpt.length <= 171);
  assert.ok(!/\s{2,}/.test(excerpt));
  assert.equal(excerpt, buildExcerpt(STORY, 170));
  const long = buildExcerpt({ acts: [{ text: 'word '.repeat(200) }] }, 60);
  assert.ok(long.length <= 61);
  assert.ok(long.endsWith('…'));
  assert.equal(buildExcerpt({ acts: [{ text: '   ' }] }).length > 0, true);
  assert.equal(buildExcerpt(null).length > 0, true);
  assert.equal(buildExcerpt({ acts: [{ text: 'Short and sweet.' }] }), 'Short and sweet.');
});

test('posterFilename is a safe slug', () => {
  assert.equal(posterFilename('The Restless River!', '2026-03-04T10:00:00.000Z'), 'sapna-studio-the-restless-river-2026-03-04.png');
  assert.equal(posterFilename('नदी का सपना', 'not-a-date'), 'sapna-studio-dream-undated.png');
  assert.equal(posterFilename('', ''), 'sapna-studio-dream-undated.png');
  assert.ok(!posterFilename('../../etc/passwd', '').includes('/'));
});

function mockContext() {
  const calls = { fillText: [], stroke: 0, fill: 0, arc: 0 };
  const gradient = { addColorStop() {} };
  const base = {
    measureText(text) { return { width: String(text).length * 20 }; },
    createLinearGradient() { return gradient; },
    createRadialGradient() { return gradient; }
  };
  const proxy = new Proxy(base, {
    get(target, prop) {
      if (prop in target) return target[prop];
      if (prop === 'fillText') return (text) => { calls.fillText.push(String(text)); };
      if (prop === 'stroke') return () => { calls.stroke += 1; };
      if (prop === 'fill') return () => { calls.fill += 1; };
      if (prop === 'arc') return () => { calls.arc += 1; };
      return () => {};
    },
    set(target, prop, value) { target[prop] = value; return true; }
  });
  return { proxy, calls };
}

function mockCanvas() {
  const { proxy, calls } = mockContext();
  return { canvas: { width: 0, height: 0, getContext: () => proxy }, calls };
}

test('renderPoster draws title, excerpt and wordmark at 1080x1350', () => {
  const { canvas, calls } = mockCanvas();
  const result = renderPoster(canvas, { analysis: ANALYSIS, story: STORY, date: '2026-04-01T10:00:00.000Z' });
  assert.equal(result, canvas);
  assert.equal(canvas.width, 1080);
  assert.equal(canvas.height, 1350);
  const allText = calls.fillText.join(' | ');
  assert.ok(allText.includes('Sapna Studio'));
  assert.ok(allText.includes(STORY.title));
  assert.ok(/APR 2026/.test(allText));
  assert.ok(calls.stroke > 10);
  assert.ok(calls.fillText.length >= 4, 'eyebrow + title + 2 excerpt lines + footer');
});

test('renderPoster renders every setting silhouette and theme motif without errors', () => {
  const settings = PLACES.map((p) => p.id).concat(['unknown']);
  const themeIds = THEMES.map((t) => t.id);
  assert.deepEqual([...MOTIF_THEMES].sort(), [...themeIds].sort(), 'every theme should have a poster motif');
  const moods = [-0.9, 0, 0.7];
  settings.forEach((settingId, i) => {
    for (const mood of moods) {
      const { canvas, calls } = mockCanvas();
      renderPoster(canvas, {
        analysis: {
          mood,
          moodLabel: 'Mixed',
          setting: { id: settingId, label: settingId, count: 1 },
          themes: [{ id: themeIds[i % themeIds.length], label: 'x', count: 2 }, { id: themeIds[(i + 5) % themeIds.length], label: 'y', count: 1 }]
        },
        story: STORY,
        date: '2026-04-01T10:00:00.000Z'
      });
      assert.equal(canvas.width, 1080);
      assert.ok(calls.fill > 20, `setting ${settingId} should draw scenery`);
    }
  });
  themeIds.forEach((themeId) => {
    const { canvas, calls } = mockCanvas();
    renderPoster(canvas, {
      analysis: { mood: 0.4, moodLabel: 'Warm', setting: { id: 'unknown', label: 'x', count: 0 }, themes: [{ id: themeId, label: themeId, count: 1 }] },
      story: STORY,
      date: '2026-04-01T10:00:00.000Z'
    });
    assert.ok(calls.stroke > 15, `motif ${themeId} should draw strokes`);
  });
});

test('renderPoster tolerates missing or empty entries and long titles', () => {
  const { canvas, calls } = mockCanvas();
  assert.doesNotThrow(() => renderPoster(canvas));
  assert.ok(calls.fillText.length > 0);
  const second = mockCanvas();
  const longTitle = 'A Very Long Dream Title That Keeps Going And Going Until It Must Wrap Across Two Lines Gracefully';
  renderPoster(second.canvas, {
    analysis: { mood: 5, themes: [], setting: null },
    story: { title: longTitle, acts: [{ text: 'A short excerpt for a very long title.' }] },
    date: ''
  });
  const drawn = second.calls.fillText.join(' ');
  assert.ok(drawn.includes('Sapna Studio'));
  assert.ok(drawn.length > 40);
});
