// Sapna Studio — pattern insights and SVG chart geometry. Pure and deterministic.

export const UNLOCK_AT = 3;
export const RECENT_WINDOW = 7;
export const TOP_LIMIT = 6;
export const MOOD_TREND_THRESHOLD = 0.12;

function round2(value) {
  return Math.round(value * 100) / 100;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function normalizeEntries(entries) {
  if (!Array.isArray(entries)) return [];
  return entries
    .filter((e) => e && typeof e === 'object' && e.analysis && typeof e.analysis === 'object')
    .map((entry, index) => ({ entry, index, time: Date.parse(entry.date) }))
    .sort((a, b) => {
      const ta = Number.isFinite(a.time) ? a.time : Infinity;
      const tb = Number.isFinite(b.time) ? b.time : Infinity;
      return ta - tb || a.index - b.index;
    })
    .map((item) => item.entry);
}

function groupList(entry, field) {
  const value = entry.analysis[field];
  return Array.isArray(value) ? value.filter((g) => g && typeof g.id === 'string') : [];
}

/** Count in how many dreams (not how many times) each group id appears. */
export function countGroups(entries, field) {
  const counts = new Map();
  for (const entry of entries) {
    const seen = new Set();
    for (const group of groupList(entry, field)) {
      if (seen.has(group.id)) continue;
      seen.add(group.id);
      const current = counts.get(group.id);
      if (current) current.count += 1;
      else counts.set(group.id, { id: group.id, label: String(group.label || group.id), count: 1 });
    }
  }
  return Array.from(counts.values());
}

export function topGroups(entries, field, limit = TOP_LIMIT) {
  const list = normalizeEntries(entries);
  const total = list.length;
  return countGroups(list, field)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, limit)
    .map((g) => ({ ...g, share: total ? Math.round((g.count / total) * 100) : 0 }));
}

function shareSentence(label, count, windowSize) {
  return `${label} appeared in ${count} of your last ${windowSize} dream${windowSize === 1 ? '' : 's'}.`;
}

function pickWindowsTop(windowEntries, field) {
  const ranked = countGroups(windowEntries, field).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
  return ranked[0] || null;
}

/** Geometry for the mood-over-time SVG chart. Pure: returns coordinates + path strings. */
export function buildMoodChart(series, options = {}) {
  const width = options.width || 640;
  const height = options.height || 220;
  const padding = { top: 18, right: 18, bottom: 30, left: 36, ...(options.padding || {}) };
  const plotLeft = padding.left;
  const plotTop = padding.top;
  const plotWidth = Math.max(0, width - padding.left - padding.right);
  const plotHeight = Math.max(0, height - padding.top - padding.bottom);
  const plotBottom = plotTop + plotHeight;
  const yFor = (mood) => round2(plotTop + (1 - (clamp(mood, -1, 1) + 1) / 2) * plotHeight);
  const list = Array.isArray(series) ? series.filter((p) => p && Number.isFinite(p.mood)) : [];
  const points = list.map((point, i) => {
    const x = list.length === 1 ? plotLeft + plotWidth / 2 : plotLeft + (i * plotWidth) / (list.length - 1);
    const mood = clamp(point.mood, -1, 1);
    return {
      index: i,
      id: point.id,
      date: point.date,
      mood: round2(mood),
      label: point.label || '',
      x: round2(x),
      y: yFor(mood)
    };
  });
  let linePath = '';
  let areaPath = '';
  if (points.length > 0) {
    linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
    const first = points[0];
    const last = points[points.length - 1];
    areaPath = `${linePath} L${last.x} ${round2(plotBottom)} L${first.x} ${round2(plotBottom)} Z`;
  }
  const ticks = [1, 0.5, 0, -0.5, -1].map((value) => ({ value, y: yFor(value) }));
  return {
    width,
    height,
    padding,
    plot: { left: plotLeft, top: plotTop, width: plotWidth, height: plotHeight, right: plotLeft + plotWidth, bottom: plotBottom },
    points,
    linePath,
    areaPath,
    baselineY: round2(plotBottom),
    zeroY: yFor(0),
    ticks
  };
}

/**
 * Compute insights for a list of canonical entries (any order; sorted by date).
 * Insights unlock after `unlockAt` dreams.
 */
export function computePatterns(entries, options = {}) {
  const unlockAt = Number.isInteger(options.unlockAt) && options.unlockAt > 0 ? options.unlockAt : UNLOCK_AT;
  const recentWindow = Number.isInteger(options.recentWindow) && options.recentWindow > 0 ? options.recentWindow : RECENT_WINDOW;
  const limit = Number.isInteger(options.limit) && options.limit > 0 ? options.limit : TOP_LIMIT;
  const list = normalizeEntries(entries);
  const count = list.length;
  const locked = count < unlockAt;
  const windowSize = Math.min(recentWindow, count);
  const windowEntries = windowSize > 0 ? list.slice(-windowSize) : [];

  const themes = topGroups(list, 'themes', limit);
  const people = topGroups(list, 'people', limit);
  const places = topGroups(list, 'places', limit);
  const emotions = topGroups(list, 'emotions', limit);

  const moodSeries = list.map((entry) => ({
    id: entry.id,
    date: entry.date,
    mood: Number.isFinite(entry.analysis.mood) ? entry.analysis.mood : 0,
    label: entry.analysis.moodLabel || 'Mixed'
  }));
  const moodAverage = moodSeries.length
    ? round2(moodSeries.reduce((sum, p) => sum + p.mood, 0) / moodSeries.length)
    : null;

  let moodDelta = 0;
  let moodTrend = 'steady';
  if (moodSeries.length >= 2) {
    const half = Math.floor(moodSeries.length / 2);
    const earlier = moodSeries.slice(0, half);
    const later = moodSeries.slice(moodSeries.length - half);
    const avg = (arr) => arr.reduce((sum, p) => sum + p.mood, 0) / arr.length;
    moodDelta = round2(avg(later) - avg(earlier));
    if (moodDelta > MOOD_TREND_THRESHOLD) moodTrend = 'brighter';
    else if (moodDelta < -MOOD_TREND_THRESHOLD) moodTrend = 'heavier';
  }

  const insights = [];
  if (windowSize > 0) {
    const fields = [
      ['themes', 'Theme'],
      ['people', 'Person'],
      ['places', 'Place'],
      ['emotions', 'Emotion']
    ];
    for (const [field] of fields) {
      const top = pickWindowsTop(windowEntries, field);
      if (top) insights.push(shareSentence(top.label, top.count, windowSize));
    }
    if (count >= 2) {
      if (moodTrend === 'brighter') insights.push('Your dreams have felt brighter lately.');
      else if (moodTrend === 'heavier') insights.push('Your dreams have felt heavier lately — be gentle with yourself.');
      else insights.push('Your dream moods have been fairly steady lately.');
    } else {
      insights.push('Your first dream is saved — one dream is a moment, many become a pattern.');
    }
  }
  if (insights.length === 0) {
    insights.push('No recurring symbols yet — keep writing; patterns will surface as your journal grows.');
  }

  return {
    locked,
    unlockAt,
    count,
    remaining: Math.max(0, unlockAt - count),
    progress: Math.min(1, count / unlockAt),
    windowSize,
    themes,
    people,
    places,
    emotions,
    moodSeries,
    moodAverage,
    moodTrend,
    moodDelta,
    insights
  };
}
