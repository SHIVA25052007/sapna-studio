import { analyzeDream } from '../js/analyzer.js';
import { generateStory } from '../js/story.js';
import { createEntry } from '../js/store.js';

let counter = 0;

/** Build a canonical, fully analyzed entry with deterministic id and ascending date. */
export function makeEntry(text, { id, date } = {}) {
  counter += 1;
  const analysis = analyzeDream(text);
  const story = generateStory(text, analysis);
  const stamp = date || new Date(Date.UTC(2026, 0, 1 + counter, 8, 0, 0)).toISOString();
  return createEntry({
    text,
    analysis,
    story,
    id: id || `dream-test-${String(counter).padStart(4, '0')}`,
    date: stamp
  });
}

/** Minimal in-memory Storage implementation for tests. */
export function memoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem(key) { return map.has(key) ? map.get(key) : null; },
    setItem(key, value) { map.set(key, String(value)); },
    removeItem(key) { map.delete(key); },
    clear() { map.clear(); },
    key(index) { return Array.from(map.keys())[index] ?? null; },
    get length() { return map.size; },
    dump() { return Object.fromEntries(map); }
  };
}
