// Sapna Studio — deterministic dream analyzer.
// Pure functions only: no DOM, no network, no randomness, no clock.

import {
  THEMES, PEOPLE, PLACES, EMOTIONS, UNKNOWN_PLACE,
  LEXICON_VERSION, THEME_VALENCE, moodLabelFor
} from './lexicon.js';

const MAX_TERMS_PER_GROUP = 24;
const MAX_SYMBOLS = 12;
const termRegexCache = new Map();

/** Normalize text the same way for every lexicon lookup. */
export function normalizeText(text) {
  return String(text)
    .normalize('NFC')
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

/** FNV-1a 32-bit hash — used for deterministic template + poster choices. */
export function hashString(input) {
  const str = String(input);
  let hash = 0x811c9dc5;
  for (let i = 0; i < str.length; i += 1) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function phraseRegex(term) {
  const normalized = normalizeText(term);
  const body = escapeRegex(normalized).replace(/\\?\s+/g, '\\s+');
  // Unicode-aware boundaries so Devanagari / Kannada words match cleanly.
  return new RegExp(`(?<![\\p{L}\\p{M}\\p{N}])${body}(?![\\p{L}\\p{M}\\p{N}])`, 'gu');
}

function countOccurrences(normalizedText, term) {
  const key = normalizeText(term);
  if (!key) return 0;
  let regex = termRegexCache.get(key);
  if (!regex) {
    regex = phraseRegex(key);
    termRegexCache.set(key, regex);
  }
  regex.lastIndex = 0;
  const matches = normalizedText.match(regex);
  return matches ? matches.length : 0;
}

function extractGroups(normalizedText, definitions, { withValence = false } = {}) {
  const groups = [];
  definitions.forEach((def, order) => {
    let count = 0;
    let firstIndex = Infinity;
    const terms = [];
    for (const rawTerm of def.words) {
      const key = normalizeText(rawTerm);
      const hits = countOccurrences(normalizedText, key);
      if (hits > 0) {
        count += hits;
        const at = normalizedText.indexOf(key);
        if (at >= 0 && at < firstIndex) firstIndex = at;
        terms.push({ term: rawTerm, count: hits });
      }
    }
    if (count > 0) {
      terms.sort((a, b) => b.count - a.count);
      const group = {
        id: def.id,
        label: def.label,
        count,
        terms: terms.slice(0, MAX_TERMS_PER_GROUP),
        _order: order,
        _firstIndex: firstIndex
      };
      if (withValence) group.valence = def.valence;
      groups.push(group);
    }
  });
  return groups;
}

function byCountThenOrder(a, b) {
  return b.count - a.count || a._order - b._order;
}

function round2(value) {
  return Math.round(value * 100) / 100;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Analyze a dream journal entry.
 * @param {string} text raw dream text
 * @returns {object} deterministic analysis with themes, symbols, people, places,
 *   emotions, mood (-1..1), moodLabel and setting.
 */
export function analyzeDream(text) {
  if (typeof text !== 'string') {
    throw new TypeError('analyzeDream expects a string');
  }
  const trimmed = text.trim();
  const normalized = normalizeText(trimmed);
  const tokens = normalized ? normalized.split(' ').filter((t) => /[\p{L}\p{N}]/u.test(t)) : [];

  const themeGroups = extractGroups(normalized, THEMES).sort(byCountThenOrder);
  const peopleGroups = extractGroups(normalized, PEOPLE).sort(byCountThenOrder);
  const placeGroups = extractGroups(normalized, PLACES)
    .sort((a, b) => b.count - a.count || a._firstIndex - b._firstIndex || a._order - b._order);
  const emotionGroups = extractGroups(normalized, EMOTIONS, { withValence: true }).sort(byCountThenOrder);

  // Mood: weighted average of emotion valence. If no emotion words are present,
  // fall back to a gentle prior from the themes (discounted, never a diagnosis).
  const emotionHits = emotionGroups.reduce((sum, g) => sum + g.count, 0);
  let mood = 0;
  if (emotionHits > 0) {
    const weighted = emotionGroups.reduce((sum, g) => sum + g.valence * g.count, 0);
    mood = weighted / emotionHits;
  } else if (themeGroups.length > 0) {
    const totalThemeHits = themeGroups.reduce((sum, g) => sum + g.count, 0);
    const prior = themeGroups.reduce((sum, g) => sum + (THEME_VALENCE[g.id] || 0) * g.count, 0) / totalThemeHits;
    mood = prior * 0.6;
  }
  mood = round2(clamp(mood, -1, 1));

  // Symbols: individual matched dream words with their theme, strongest first.
  const symbols = [];
  for (const group of themeGroups) {
    for (const item of group.terms) {
      symbols.push({ term: item.term, count: item.count, theme: group.id });
    }
  }
  symbols.sort((a, b) => {
    const themeA = THEMES.findIndex((t) => t.id === a.theme);
    const themeB = THEMES.findIndex((t) => t.id === b.theme);
    return b.count - a.count || themeA - themeB || a.term.localeCompare(b.term);
  });

  const settingGroup = placeGroups[0];
  const setting = settingGroup
    ? { id: settingGroup.id, label: settingGroup.label, count: settingGroup.count }
    : { id: UNKNOWN_PLACE.id, label: UNKNOWN_PLACE.label, count: 0 };

  return {
    version: LEXICON_VERSION,
    wordCount: tokens.length,
    charCount: trimmed.length,
    themes: themeGroups.slice(0, MAX_SYMBOLS).map(stripInternal),
    symbols: symbols.slice(0, MAX_SYMBOLS).map((s) => ({ ...s })),
    people: peopleGroups.map(stripInternal),
    places: placeGroups.map(stripInternal),
    emotions: emotionGroups.map((g) => ({ ...stripInternal(g), valence: g.valence })),
    mood,
    moodLabel: moodLabelFor(mood),
    setting
  };
}

function stripInternal(group) {
  return { id: group.id, label: group.label, count: group.count, terms: group.terms };
}

/** Short human summary used by the UI and AI prompt (never contains HTML). */
export function describeAnalysis(analysis) {
  if (!analysis || typeof analysis !== 'object') return '';
  const themePart = (analysis.themes || []).slice(0, 4).map((t) => t.label).join(', ');
  const peoplePart = (analysis.people || []).slice(0, 3).map((p) => p.label).join(', ');
  const emotionPart = (analysis.emotions || []).slice(0, 3).map((e) => e.label).join(', ');
  return [
    themePart ? `Themes: ${themePart}` : '',
    peoplePart ? `People: ${peoplePart}` : '',
    emotionPart ? `Emotions: ${emotionPart}` : '',
    `Mood: ${analysis.moodLabel || 'Mixed'} (${analysis.mood})`,
    `Setting: ${analysis.setting ? analysis.setting.label : UNKNOWN_PLACE.label}`
  ].filter(Boolean).join('. ');
}
