// Sapna Studio — deterministic 3-act story engine + optional AI weaving.
// The local engine is pure: the same dream text always yields the same story.

import { analyzeDream, hashString } from './analyzer.js';
import * as D from './story-data.js';
import { generateAiStory, isAiConfigured } from './ai.js';

export function toneForMood(mood) {
  if (mood >= 0.5) return 'bright';
  if (mood >= 0.15) return 'warm';
  if (mood > -0.15) return 'neutral';
  if (mood > -0.5) return 'uneasy';
  return 'heavy';
}

function choose(list, text, salt) {
  return list[hashString(`${salt}|${text}`) % list.length];
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => (vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : ''));
}

function capitalizeFirst(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

const SMALL_WORDS = new Set(['of', 'and', 'the', 'at', 'for', 'a', 'in', 'to', 'on']);

export function titleCase(input) {
  const words = String(input).trim().split(/\s+/).filter(Boolean);
  return words.map((word, index) => {
    const lower = word.toLowerCase();
    if (index > 0 && index < words.length - 1 && SMALL_WORDS.has(lower)) return lower;
    return lower.split('-').map((part) => (part ? capitalizeFirst(part) : part)).join('-');
  }).join(' ');
}

function personVars(person) {
  const info = D.PEOPLE_PHRASES[person.id] || { phrase: 'someone', they: 'they' };
  return { person: info.phrase, Person: capitalizeFirst(info.phrase), they: info.they };
}

function ensureAnalysis(text, analysis) {
  if (!analysis || typeof analysis !== 'object' || !Array.isArray(analysis.themes)) {
    return analyzeDream(text);
  }
  const hasThemes = analysis.themes.length > 0;
  const hasSymbols = Array.isArray(analysis.symbols) && analysis.symbols.length > 0;
  if (hasThemes && !hasSymbols) return analyzeDream(text);
  return analysis;
}

function symbolForTheme(theme, symbols) {
  const match = symbols.find((s) => s.theme === theme.id);
  if (match && match.term) return match.term;
  return (D.TITLE_NOUNS[theme.id] || 'image').toLowerCase();
}

function buildContext(text, analysis) {
  const themes = analysis.themes || [];
  const symbols = analysis.symbols || [];
  const people = analysis.people || [];
  const mood = Number.isFinite(analysis.mood) ? analysis.mood : 0;
  const topTheme = themes[0] || null;
  const secondTheme = themes[1] && themes[1].id !== (topTheme && topTheme.id) ? themes[1] : null;
  const symbolA = topTheme ? symbolForTheme(topTheme, symbols) : null;
  let symbolB = secondTheme ? symbolForTheme(secondTheme, symbols) : null;
  if (!symbolB) {
    const extra = symbols.find((s) => s.term !== symbolA);
    symbolB = extra ? extra.term : null;
  }
  const topPerson = people[0] || null;
  const secondPerson = people[1] && people[1].id !== (topPerson && topPerson.id) ? people[1] : null;
  const settingId = analysis.setting && D.SETTINGS_OPENINGS[analysis.setting.id] ? analysis.setting.id : 'unknown';
  return {
    mood,
    tone: toneForMood(mood),
    topTheme,
    secondTheme,
    symbolA,
    symbolB,
    topPerson,
    secondPerson,
    settingId
  };
}

export function buildTitle(text, ctx) {
  const { tone, topTheme, topPerson, symbolA, symbolB } = ctx;
  const adj = choose(D.TITLE_ADJ[tone], text, 'title-adj');
  const noun = topTheme ? D.TITLE_NOUNS[topTheme.id] || 'Dream' : choose(D.GENERIC_NOUNS, text, 'title-noun');
  const person = topPerson ? personVars(topPerson) : null;
  const patterns = [
    () => `The ${adj} ${noun}`,
    () => `${adj} ${noun}`,
    () => `Where the ${noun} ${choose(D.TITLE_VERBS[tone], text, 'title-verb')}`,
    () => `${noun} at ${choose(D.TIME_PHRASES, text, 'title-time')}`,
    () => `What the ${noun} ${tone === 'uneasy' || tone === 'heavy' ? 'Kept' : 'Knew'}`,
    () => `${choose(D.TIME_ADJECTIVES, text, 'title-time-adj')} ${noun}`
  ];
  if (person) patterns.push(() => `A ${noun} for ${person.Person}`);
  if (symbolA && symbolB) patterns.push(() => `Of ${titleCase(symbolA)} and ${titleCase(symbolB)}`);
  if (!topTheme) patterns.push(() => `Notes from a ${adj} Dream`);
  const index = hashString(`title-pattern|${text}`) % patterns.length;
  return titleCase(patterns[index]()).slice(0, 90).trim() || 'An Untitled Dream';
}

/**
 * Build the deterministic local 3-act story.
 * @param {string} text dream text
 * @param {object} [analysis] optional precomputed analyzeDream(text) result
 */
export function generateStory(text, analysis) {
  const source = typeof text === 'string' ? text : '';
  const a = ensureAnalysis(source, analysis);
  const ctx = buildContext(source, a);
  const { tone, topTheme, secondTheme, symbolA, symbolB, topPerson, secondPerson, settingId } = ctx;

  const person = topPerson ? personVars(topPerson) : null;
  const second = secondPerson ? personVars(secondPerson) : null;

  // ---- Act 1: Beginning -------------------------------------------------
  const act1 = [choose(D.SETTINGS_OPENINGS[settingId], source, 'opening')];
  if (person) act1.push(fill(choose(D.PERSON_INTROS, source, 'person-intro'), person));
  if (second && hashString(`second-person|${source}`) % 2 === 0) {
    act1.push(fill(choose(D.SECOND_PERSON_INTROS, source, 'person-intro-2'), { person2: second.person }));
  }
  if (topTheme) {
    act1.push(fill(choose(D.THEME_BEGIN[topTheme.id], source, 'theme-begin'), { symbol: symbolA }));
  } else {
    act1.push(choose(D.GENERIC_BEGIN, source, 'generic-begin'));
  }
  act1.push(choose(D.MOOD_BEGIN[tone], source, 'mood-begin'));

  // ---- Act 2: Turn ------------------------------------------------------
  const act2 = [];
  if (topTheme) {
    act2.push(fill(choose(D.THEME_TURN[topTheme.id], source, 'theme-turn'), { symbol: symbolA }));
  } else {
    act2.push(choose(D.GENERIC_TURN, source, 'generic-turn'));
  }
  act2.push(choose(D.MOOD_REACT[tone], source, 'mood-react'));
  let bridged = false;
  if (person && hashString(`turn-person|${source}`) % 2 === 0) {
    act2.push(fill(choose(D.PERSON_TURNS, source, 'person-turn'), person));
    bridged = true;
  }
  if (secondTheme && symbolB) {
    act2.push(fill(D.THEME_SECOND[secondTheme.id], { symbol2: symbolB }));
    bridged = true;
  } else if (!bridged && symbolB) {
    act2.push(fill(choose(D.SYMBOL_SECOND_FILLER, source, 'symbol-second'), { symbol2: symbolB }));
    bridged = true;
  }
  if (!bridged) act2.push(choose(D.TURN_EXTRA, source, 'turn-extra'));

  // ---- Act 3: Waking ----------------------------------------------------
  const act3 = [choose(D.WAKING_OPEN[tone], source, 'waking-open')];
  if (person) {
    act3.push(fill(choose(D.WAKING_CARRY_PERSON, source, 'waking-carry'), person));
  } else if (symbolA) {
    act3.push(fill(choose(D.WAKING_CARRY_THING, source, 'waking-carry'), { symbol: symbolA }));
  } else {
    act3.push('For a long moment, the feeling stayed with me, more real than the ceiling above my bed.');
  }
  act3.push(choose(D.WAKING_REFLECT[tone], source, 'waking-reflect'));
  act3.push(choose(D.WAKING_CLOSE, source, 'waking-close'));

  const titles = D.ACT_TITLES.en;
  return {
    title: buildTitle(source, ctx),
    acts: [
      { key: 'beginning', title: titles.beginning, text: act1.join(' ') },
      { key: 'turn', title: titles.turn, text: act2.join(' ') },
      { key: 'waking', title: titles.waking, text: act3.join(' ') }
    ],
    engine: 'local',
    language: 'en'
  };
}

/** Plain-text rendering of a story (used for clipboard / sharing / tests). */
export function storyToPlainText(story) {
  if (!story || !Array.isArray(story.acts)) return '';
  const body = story.acts.map((act) => `${act.title}\n${act.text}`).join('\n\n');
  return `${story.title}\n\n${body}`;
}

/**
 * Weave a story using AI when configured, always falling back to the local
 * engine on any error. Never throws, never requires the network.
 * @returns {Promise<{story: object, aiAttempted: boolean, aiError: string|null}>}
 */
export async function weaveStory({ text, analysis, settings, fetchImpl, signal } = {}) {
  const source = typeof text === 'string' ? text : '';
  const a = ensureAnalysis(source, analysis);
  const localStory = generateStory(source, a);
  if (!isAiConfigured(settings)) {
    return { story: localStory, aiAttempted: false, aiError: null };
  }
  try {
    const aiStory = await generateAiStory({ text: source, analysis: a, settings, fetchImpl, signal });
    return { story: aiStory, aiAttempted: true, aiError: null };
  } catch (error) {
    return {
      story: generateStory(source, a),
      aiAttempted: true,
      aiError: error && error.message ? error.message : 'AI request failed'
    };
  }
}
