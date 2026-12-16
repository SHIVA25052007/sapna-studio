// Sapna Studio — browser UI controller.
// All user-supplied text is written with textContent / value only; never innerHTML.

import { analyzeDream } from './analyzer.js';
import { weaveStory } from './story.js';
import { AI_PROVIDERS, AI_LANGUAGES, AI_MODEL_PATTERN } from './ai.js';
import { renderPoster, downloadPoster, sharePoster, posterFilename } from './poster.js';
import {
  addEntry, loadEntries, deleteEntry, exportData, importEntries,
  loadSettings, saveSettings, clearSettings, clearAllData, MAX_IMPORT_BYTES
} from './store.js';
import { computePatterns, buildMoodChart } from './patterns.js';
import { moodLabelFor } from './lexicon.js';
import { EXAMPLE_DREAMS } from './examples.js';
import { createSpeechController, isSpeechSupported } from './speech.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const VIEWS = ['capture', 'journal', 'insights'];
const MIN_TEXT = 3;
const MAX_TEXT = 4000;
const MAX_TITLE_PLACEHOLDER = 'An Untitled Dream';

// ---------------------------------------------------------------------------
// Small pure helpers
// ---------------------------------------------------------------------------

function formatMood(value) {
  const n = Number.isFinite(value) ? value : 0;
  const sign = n > 0.004 ? '+' : n < -0.004 ? '−' : '';
  return `${sign}${Math.abs(n).toFixed(2)}`;
}

function moodColor(mood) {
  if (mood >= 0.15) return '#F2B866';
  if (mood <= -0.15) return '#5ED3C8';
  return '#C9C2FF';
}

function parseDate(iso) {
  const time = Date.parse(iso);
  return Number.isFinite(time) ? new Date(time) : null;
}

function formatDateTime(iso) {
  const date = parseDate(iso);
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }).format(date);
  } catch {
    return date.toISOString().slice(0, 16).replace('T', ' ');
  }
}

function formatDateShort(iso) {
  const date = parseDate(iso);
  if (!date) return '';
  try {
    return new Intl.DateTimeFormat(undefined, { day: 'numeric', month: 'short' }).format(date);
  } catch {
    return date.toISOString().slice(5, 10);
  }
}

function shortError(message) {
  const clean = String(message || '').replace(/\s+/g, ' ').trim();
  return clean.length > 140 ? `${clean.slice(0, 137)}…` : clean;
}

function languageName(code) {
  return (AI_LANGUAGES[code] && AI_LANGUAGES[code].name) || 'English';
}

function truncateText(text, max) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

function safeStorage() {
  try {
    const store = window.localStorage;
    const probe = '__sapna_probe__';
    store.setItem(probe, '1');
    store.removeItem(probe);
    return store;
  } catch {
    const map = new Map();
    return {
      getItem: (key) => (map.has(key) ? map.get(key) : null),
      setItem: (key, value) => { map.set(key, String(value)); },
      removeItem: (key) => { map.delete(key); }
    };
  }
}

function prefersReducedMotion() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function canShareFiles() {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') return false;
    const probe = new File([new Blob(['x'], { type: 'image/png' })], 'probe.png', { type: 'image/png' });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

function closeDialog(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.removeAttribute('open');
}

function openDialog(dialog) {
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------

function init() {
  const el = (id) => {
    const node = document.getElementById(id);
    if (!node) throw new Error(`Sapna Studio is missing #${id}`);
    return node;
  };

  const storage = safeStorage();
  let entries = loadEntries(storage);
  let settings = loadSettings(storage);
  let draft = null;
  let weaveToken = 0;
  let exampleIndex = 0;
  let currentView = 'capture';
  let confirmAction = null;
  let posterTarget = null;
  let toastTimer = 0;
  const expanded = new Set();

  const els = {
    // header
    aiStatus: el('ai-status'), openSettings: el('open-settings'),
    // tabs
    tabs: { capture: el('tab-capture'), journal: el('tab-journal'), insights: el('tab-insights') },
    panels: { capture: el('view-capture'), journal: el('view-journal'), insights: el('view-insights') },
    journalCount: el('journal-count'), insightsPill: el('insights-pill'),
    // capture
    form: el('dream-form'), dreamText: el('dream-text'), charCount: el('char-count'),
    voiceLang: el('voice-lang'), voiceLangField: el('voice-lang-field'),
    micBtn: el('mic-btn'), micLabel: el('mic-label'), micStatus: el('mic-status'),
    formError: el('form-error'), weaveBtn: el('weave-btn'), weaveLabel: el('weave-label'), exampleBtn: el('example-btn'),
    // result
    result: el('result'), resultTitle: el('result-title'), resultNote: el('result-note'), resultChips: el('result-chips'),
    storyActs: el('story-acts'), posterCanvas: el('poster-canvas'),
    downloadPoster: el('download-poster'), sharePoster: el('share-poster'),
    saveEntry: el('save-entry'), saveLabel: el('save-label'), startOver: el('start-over'), saveStatus: el('save-status'),
    // journal
    exportBtn: el('export-btn'), importBtn: el('import-btn'), importInput: el('import-input'),
    journalStatus: el('journal-status'), journalEmpty: el('journal-empty'), journalEmptyGo: el('journal-empty-go'),
    journalList: el('journal-list'), dangerZone: el('danger-zone'), deleteAllBtn: el('delete-all-btn'),
    // insights
    insightsLocked: el('insights-locked'), lockedTitle: el('locked-title'), lockedCopy: el('locked-copy'),
    unlockProgress: el('unlock-progress'), unlockBar: el('unlock-bar'), lockedHint: el('locked-hint'), lockedGo: el('locked-go'),
    insightsContent: el('insights-content'), moodSummary: document.querySelector('.mood-summary'),
    insightMoodLabel: el('insight-mood-label'), insightMoodScore: el('insight-mood-score'), insightMoodTrend: el('insight-mood-trend'),
    insightSentences: el('insight-sentences'), moodChart: el('mood-chart'),
    patternThemes: el('pattern-themes'), patternPeople: el('pattern-people'),
    patternPlaces: el('pattern-places'), patternEmotions: el('pattern-emotions'),
    // settings dialog
    settingsDialog: el('settings-dialog'), settingsForm: el('settings-form'), settingsClose: el('settings-close'),
    aiProvider: el('ai-provider'), aiLanguage: el('ai-language'), aiKeyField: el('ai-key-field'), aiKey: el('ai-key'),
    toggleKey: el('toggle-key'), keyState: el('key-state'), aiModelField: el('ai-model-field'), aiModel: el('ai-model'),
    settingsError: el('settings-error'), settingsSave: el('settings-save'), settingsRemove: el('settings-remove'), settingsCancel: el('settings-cancel'),
    // confirm dialog
    confirmDialog: el('confirm-dialog'), confirmTitle: el('confirm-title'), confirmCopy: el('confirm-copy'),
    confirmOk: el('confirm-ok'), confirmCancel: el('confirm-cancel'),
    // poster dialog
    posterDialog: el('poster-dialog'), posterDialogTitle: el('poster-dialog-title'), posterDialogCanvas: el('poster-dialog-canvas'),
    posterClose: el('poster-close'), posterDialogDownload: el('poster-dialog-download'), posterDialogShare: el('poster-dialog-share'),
    // toast
    toast: el('toast')
  };

  // -------------------------------------------------------------------------
  // Toast
  // -------------------------------------------------------------------------
  function toast(message) {
    if (!message) return;
    els.toast.textContent = message;
    els.toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 3600);
  }

  // -------------------------------------------------------------------------
  // Tabs & views
  // -------------------------------------------------------------------------
  function viewFromHash() {
    const hash = window.location.hash.replace('#', '').toLowerCase();
    return VIEWS.includes(hash) ? hash : 'capture';
  }

  function setView(name, { updateHash = true, focusPanel = false } = {}) {
    if (!VIEWS.includes(name)) name = 'capture';
    currentView = name;
    for (const view of VIEWS) {
      const selected = view === name;
      els.tabs[view].setAttribute('aria-selected', selected ? 'true' : 'false');
      els.tabs[view].tabIndex = selected ? 0 : -1;
      els.panels[view].hidden = !selected;
    }
    if (name === 'journal') renderJournal();
    if (name === 'insights') renderInsights();
    if (updateHash) {
      try {
        const target = name === 'capture' ? `${window.location.pathname}${window.location.search}` : `#${name}`;
        window.history.replaceState(null, '', target);
      } catch { /* file:// or sandboxed contexts may refuse — views still work */ }
    }
    if (focusPanel) els.panels[name].focus({ preventScroll: false });
  }

  for (const view of VIEWS) {
    els.tabs[view].addEventListener('click', () => setView(view));
    els.tabs[view].addEventListener('keydown', (event) => {
      const keys = ['ArrowRight', 'ArrowLeft', 'Home', 'End'];
      if (!keys.includes(event.key)) return;
      event.preventDefault();
      let index = VIEWS.indexOf(view);
      if (event.key === 'ArrowRight') index = (index + 1) % VIEWS.length;
      else if (event.key === 'ArrowLeft') index = (index - 1 + VIEWS.length) % VIEWS.length;
      else if (event.key === 'Home') index = 0;
      else index = VIEWS.length - 1;
      const next = VIEWS[index];
      setView(next);
      els.tabs[next].focus();
    });
  }

  window.addEventListener('hashchange', () => setView(viewFromHash(), { updateHash: false }));

  function goToCapture({ focus = true } = {}) {
    setView('capture');
    if (focus) {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      els.dreamText.focus({ preventScroll: true });
    }
  }

  // -------------------------------------------------------------------------
  // AI status pill
  // -------------------------------------------------------------------------
  function aiIsReady(current = settings) {
    return (current.provider === 'gemini' || current.provider === 'anthropic') && Boolean(current.apiKey);
  }

  function updateAiStatus() {
    if (aiIsReady()) {
      const info = AI_PROVIDERS[settings.provider];
      els.aiStatus.textContent = `AI · ${settings.provider === 'gemini' ? 'Gemini' : 'Claude'}`;
      els.aiStatus.dataset.mode = 'ai';
      els.aiStatus.title = `AI story mode is on. Dream text is sent to ${info.label} (${languageName(settings.language)}) when you weave a story.`;
    } else {
      els.aiStatus.textContent = 'Local engine';
      els.aiStatus.dataset.mode = 'local';
      els.aiStatus.title = 'Stories are woven on this device. No network calls.';
    }
  }

  // -------------------------------------------------------------------------
  // Capture form
  // -------------------------------------------------------------------------
  function updateCounter() {
    const length = els.dreamText.value.length;
    els.charCount.textContent = `${length} / ${MAX_TEXT}`;
    els.charCount.classList.toggle('near-limit', length > MAX_TEXT - 250);
  }

  function showFormError(message) {
    els.formError.textContent = message;
    els.formError.hidden = false;
    els.dreamText.setAttribute('aria-invalid', 'true');
  }

  function clearFormError() {
    els.formError.hidden = true;
    els.formError.textContent = '';
    els.dreamText.removeAttribute('aria-invalid');
  }

  function setWeaving(busy) {
    els.weaveBtn.disabled = busy;
    els.exampleBtn.disabled = busy;
    els.micBtn.disabled = busy;
    els.form.setAttribute('aria-busy', busy ? 'true' : 'false');
    els.weaveLabel.textContent = busy ? 'Weaving your dream…' : 'Weave my dream';
  }

  async function handleWeave(event) {
    event.preventDefault();
    clearFormError();
    const text = els.dreamText.value.replace(/\r\n/g, '\n').trim();
    if (text.length < MIN_TEXT) {
      showFormError('Write a few words about your dream first — even one image is enough to begin.');
      els.dreamText.focus();
      return;
    }
    if (text.length > MAX_TEXT) {
      showFormError(`That dream is a little too long for one entry (${MAX_TEXT} characters max). Try splitting it into two dreams.`);
      els.dreamText.focus();
      return;
    }
    if (speech && speech.isListening()) speech.stop();

    const token = ++weaveToken;
    const usedSettings = { ...settings };
    setWeaving(true);
    try {
      const analysis = analyzeDream(text);
      const date = new Date().toISOString();
      const woven = await weaveStory({ text, analysis, settings: usedSettings });
      if (token !== weaveToken) return;
      draft = {
        text,
        analysis,
        story: woven.story,
        date,
        provider: usedSettings.provider,
        aiAttempted: woven.aiAttempted,
        aiError: woven.aiError,
        savedId: null
      };
      renderResult();
    } catch (error) {
      if (token !== weaveToken) return;
      showFormError('Something went wrong while weaving your dream. Please try again.');
    } finally {
      if (token === weaveToken) setWeaving(false);
    }
  }

  els.form.addEventListener('submit', handleWeave);
  els.dreamText.addEventListener('input', () => {
    updateCounter();
    if (!els.formError.hidden) clearFormError();
  });

  function loadExample() {
    clearFormError();
    const example = EXAMPLE_DREAMS[exampleIndex % EXAMPLE_DREAMS.length];
    exampleIndex += 1;
    els.dreamText.value = example;
    updateCounter();
    els.dreamText.focus();
    try { els.dreamText.setSelectionRange(example.length, example.length); } catch { /* ignore */ }
  }
  els.exampleBtn.addEventListener('click', loadExample);

  // -------------------------------------------------------------------------
  // Voice input (optional, hidden when unsupported)
  // -------------------------------------------------------------------------
  let speech = null;
  function initSpeech() {
    if (!isSpeechSupported()) {
      els.micBtn.hidden = true;
      els.voiceLangField.hidden = true;
      els.micStatus.textContent = '';
      return;
    }
    els.micBtn.hidden = false;
    els.voiceLangField.hidden = false;
    speech = createSpeechController({
      getLanguage: () => els.voiceLang.value,
      onTranscript: (spoken) => {
        const current = els.dreamText.value;
        const separator = current && !/\s$/.test(current) ? ' ' : '';
        let next = `${current}${separator}${spoken}`;
        if (next.length > MAX_TEXT) next = next.slice(0, MAX_TEXT);
        els.dreamText.value = next;
        updateCounter();
        clearFormError();
        try { els.dreamText.setSelectionRange(next.length, next.length); } catch { /* ignore */ }
      },
      onStatus: (status) => {
        const listening = status === 'listening';
        els.micBtn.setAttribute('aria-pressed', listening ? 'true' : 'false');
        els.micBtn.classList.toggle('listening', listening);
        els.micLabel.textContent = listening ? 'Stop' : 'Speak';
        if (listening) els.micStatus.textContent = 'Listening… speak naturally, then tap Stop.';
        else if (els.micStatus.textContent.startsWith('Listening')) els.micStatus.textContent = '';
      },
      onError: (message) => {
        els.micStatus.textContent = message;
      }
    });
    els.micBtn.addEventListener('click', () => {
      if (!speech) return;
      if (speech.isListening()) speech.stop();
      else {
        els.micStatus.textContent = '';
        speech.start();
      }
    });
    els.voiceLang.addEventListener('change', () => {
      if (speech && speech.isListening()) {
        speech.abort();
        els.micStatus.textContent = 'Voice language changed — tap Speak to start again.';
      }
    });
  }

  // -------------------------------------------------------------------------
  // Result rendering
  // -------------------------------------------------------------------------
  function addChip(list, text, kind) {
    const li = document.createElement('li');
    li.className = `chip${kind ? ` ${kind}` : ''}`;
    li.textContent = text;
    list.append(li);
  }

  function renderResult() {
    const { analysis, story } = draft;
    const title = (story.title || '').trim() || MAX_TITLE_PLACEHOLDER;
    els.resultTitle.textContent = title;

    // AI note (only when AI mode was involved)
    let note = '';
    let tone = 'info';
    if (draft.aiAttempted && draft.aiError) {
      note = `AI mode couldn’t finish (${shortError(draft.aiError)}), so this story was woven by the local engine on your device — nothing was lost.`;
      tone = 'warn';
    } else if (draft.aiAttempted) {
      const provider = AI_PROVIDERS[draft.provider] || AI_PROVIDERS.gemini;
      note = `Story woven with ${provider.label} in ${languageName(story.language)}. Your dream text was sent to ${provider.label} for this story only.`;
      tone = 'info';
    }
    els.resultNote.textContent = note;
    els.resultNote.hidden = !note;
    els.resultNote.dataset.tone = tone;

    // Chips
    els.resultChips.replaceChildren();
    const mood = Number.isFinite(analysis.mood) ? analysis.mood : 0;
    addChip(els.resultChips, `Mood: ${analysis.moodLabel || moodLabelFor(mood)} (${formatMood(mood)})`, `mood mood-${mood >= 0.15 ? 'warm' : mood <= -0.15 ? 'cool' : 'mid'}`);
    const setting = analysis.setting;
    if (setting && setting.label) addChip(els.resultChips, `Setting: ${setting.label}`, 'setting');
    (analysis.themes || []).slice(0, 4).forEach((theme) => {
      addChip(els.resultChips, theme.count > 1 ? `${theme.label} ×${theme.count}` : theme.label, 'theme');
    });
    if ((analysis.people || []).length) {
      addChip(els.resultChips, `People: ${analysis.people.slice(0, 3).map((p) => p.label).join(', ')}`, 'people');
    }
    if ((analysis.emotions || []).length) {
      addChip(els.resultChips, `Emotions: ${analysis.emotions.slice(0, 3).map((e) => e.label).join(', ')}`, 'emotion');
    }

    // Story acts
    els.storyActs.replaceChildren();
    (story.acts || []).forEach((act, index) => {
      const li = document.createElement('li');
      li.className = 'act';
      const kicker = document.createElement('p');
      kicker.className = 'act-kicker';
      kicker.textContent = `Act ${index + 1}`;
      const heading = document.createElement('h3');
      heading.className = 'act-title';
      heading.textContent = act.title || ['Beginning', 'The Turn', 'Waking'][index] || '';
      const body = document.createElement('p');
      body.className = 'act-text';
      body.textContent = act.text || '';
      li.append(kicker, heading, body);
      els.storyActs.append(li);
    });

    // Poster
    try {
      renderPoster(els.posterCanvas, { analysis, story, date: draft.date });
    } catch { /* poster is a bonus — story still works */ }
    els.posterCanvas.setAttribute('aria-label', `Dream poster for “${title}”`);
    els.sharePoster.hidden = !canShareFiles();

    // Save controls
    els.saveEntry.disabled = false;
    els.saveLabel.textContent = 'Save to journal';
    els.saveStatus.textContent = '';
    els.saveStatus.classList.remove('error-text');

    // Reveal + announce
    const wasHidden = els.result.hidden;
    els.result.hidden = false;
    if (wasHidden) {
      try {
        els.result.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      } catch { /* older browsers */ }
      els.resultTitle.focus({ preventScroll: true });
    }
  }

  function handleSave() {
    if (!draft || draft.savedId) return;
    try {
      const entry = addEntry(
        storage,
        { text: draft.text, analysis: draft.analysis, story: draft.story },
        { date: draft.date }
      );
      draft.savedId = entry.id;
      entries = loadEntries(storage);
      els.saveEntry.disabled = true;
      els.saveLabel.textContent = 'Saved to journal';
      els.saveStatus.textContent = 'Saved. You’ll find it any time under Journal.';
      refreshAfterEntriesChange();
      toast('Dream saved to your journal.');
    } catch (error) {
      els.saveStatus.textContent = (error && error.message) || 'Could not save this dream. Your browser storage may be full.';
      els.saveStatus.classList.add('error-text');
      toast('Could not save this dream.');
    }
  }
  els.saveEntry.addEventListener('click', handleSave);

  els.startOver.addEventListener('click', () => {
    weaveToken += 1;
    draft = null;
    els.result.hidden = true;
    els.dreamText.value = '';
    updateCounter();
    clearFormError();
    if (speech && speech.isListening()) speech.abort();
    els.micStatus.textContent = '';
    setWeaving(false);
    goToCapture();
  });

  async function handleDownload(canvas, filename) {
    try {
      await downloadPoster(canvas, filename);
      toast('Poster saved as PNG.');
    } catch {
      toast('Could not download the poster in this browser.');
    }
  }

  async function handleShare(canvas, title) {
    try {
      const result = await sharePoster(canvas, {
        title: `“${title}” — Sapna Studio`,
        text: 'A dream woven into a story and poster with Sapna Studio.',
        filename: posterFilename(title, new Date().toISOString())
      });
      if (result === 'unsupported') toast('Sharing isn’t available here — download the PNG instead.');
      else if (result === 'shared') toast('Shared!');
    } catch {
      toast('Sharing didn’t work. Try downloading the PNG instead.');
    }
  }

  els.downloadPoster.addEventListener('click', () => {
    if (!draft) return;
    handleDownload(els.posterCanvas, posterFilename(draft.story.title, draft.date));
  });
  els.sharePoster.addEventListener('click', () => {
    if (!draft) return;
    handleShare(els.posterCanvas, draft.story.title || MAX_TITLE_PLACEHOLDER);
  });

  // -------------------------------------------------------------------------
  // Refresh helpers
  // -------------------------------------------------------------------------
  function refreshAfterEntriesChange() {
    els.journalCount.textContent = String(entries.length);
    renderJournal();
    renderInsights();
  }

  // -------------------------------------------------------------------------
  // Confirm dialog
  // -------------------------------------------------------------------------
  function openConfirm({ title, copy, okLabel = 'Delete', onConfirm }) {
    els.confirmTitle.textContent = title;
    els.confirmCopy.textContent = copy;
    els.confirmOk.textContent = okLabel;
    confirmAction = onConfirm;
    openDialog(els.confirmDialog);
    els.confirmCancel.focus();
  }
  els.confirmCancel.addEventListener('click', () => {
    confirmAction = null;
    closeDialog(els.confirmDialog);
  });
  els.confirmOk.addEventListener('click', () => {
    const action = confirmAction;
    confirmAction = null;
    closeDialog(els.confirmDialog);
    if (typeof action === 'function') action();
  });
  els.confirmDialog.addEventListener('close', () => { confirmAction = null; });
  els.confirmDialog.addEventListener('cancel', () => { confirmAction = null; });

  // -------------------------------------------------------------------------
  // Poster dialog
  // -------------------------------------------------------------------------
  function openPosterDialog(entry) {
    posterTarget = entry;
    const title = entry.story.title || MAX_TITLE_PLACEHOLDER;
    els.posterDialogTitle.textContent = title;
    renderPoster(els.posterDialogCanvas, entry);
    els.posterDialogCanvas.setAttribute('aria-label', `Dream poster for “${title}”`);
    els.posterDialogShare.hidden = !canShareFiles();
    openDialog(els.posterDialog);
  }
  els.posterClose.addEventListener('click', () => closeDialog(els.posterDialog));
  els.posterDialogDownload.addEventListener('click', () => {
    if (!posterTarget) return;
    handleDownload(els.posterDialogCanvas, posterFilename(posterTarget.story.title, posterTarget.date));
  });
  els.posterDialogShare.addEventListener('click', () => {
    if (!posterTarget) return;
    handleShare(els.posterDialogCanvas, posterTarget.story.title || MAX_TITLE_PLACEHOLDER);
  });
  els.posterDialog.addEventListener('close', () => { posterTarget = null; });

  // -------------------------------------------------------------------------
  // Journal
  // -------------------------------------------------------------------------
  function setJournalStatus(message, isError = false) {
    els.journalStatus.textContent = message;
    els.journalStatus.classList.toggle('error-text', Boolean(isError));
  }

  function buildEntryCard(entry) {
    const li = document.createElement('li');
    li.className = 'card journal-item';

    const head = document.createElement('div');
    head.className = 'journal-item-head';
    const titleWrap = document.createElement('div');
    titleWrap.className = 'journal-title-wrap';
    const h3 = document.createElement('h3');
    h3.className = 'journal-title';
    h3.textContent = entry.story.title || MAX_TITLE_PLACEHOLDER;
    const meta = document.createElement('p');
    meta.className = 'journal-meta';
    const moodText = entry.analysis.moodLabel || moodLabelFor(entry.analysis.mood);
    const settingLabel = entry.analysis.setting && entry.analysis.setting.label ? entry.analysis.setting.label : 'A dream';
    const engineNote = entry.story.engine === 'ai' ? ` · AI story (${languageName(entry.story.language)})` : '';
    meta.textContent = `${formatDateTime(entry.date)} · ${moodText} (${formatMood(entry.analysis.mood)}) · ${settingLabel}${engineNote}`;
    titleWrap.append(h3, meta);
    head.append(titleWrap);

    const chips = document.createElement('ul');
    chips.className = 'chips small';
    chips.setAttribute('aria-label', 'Themes');
    const topThemes = (entry.analysis.themes || []).slice(0, 3);
    topThemes.forEach((theme) => addChip(chips, theme.label, 'theme'));
    const themeLabels = new Set(topThemes.map((theme) => theme.label.toLowerCase()));
    if (entry.analysis.setting && entry.analysis.setting.id !== 'unknown' && !themeLabels.has(entry.analysis.setting.label.toLowerCase())) {
      addChip(chips, entry.analysis.setting.label, 'setting');
    }

    const excerpt = document.createElement('p');
    excerpt.className = 'journal-excerpt';
    excerpt.textContent = truncateText(entry.text, 180);

    const actions = document.createElement('div');
    actions.className = 'journal-actions';

    const isOpen = expanded.has(entry.id);
    const panelId = `entry-story-${entry.id}`;
    const readBtn = document.createElement('button');
    readBtn.type = 'button';
    readBtn.className = 'btn secondary small';
    readBtn.textContent = isOpen ? 'Hide story' : 'Read story';
    readBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    readBtn.setAttribute('aria-controls', panelId);

    const posterBtn = document.createElement('button');
    posterBtn.type = 'button';
    posterBtn.className = 'btn ghost small';
    posterBtn.textContent = 'Poster';

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'btn danger-ghost small';
    delBtn.textContent = 'Delete';
    delBtn.setAttribute('aria-label', `Delete dream “${entry.story.title || MAX_TITLE_PLACEHOLDER}”`);

    const panel = document.createElement('div');
    panel.className = 'journal-story';
    panel.id = panelId;
    panel.hidden = !isOpen;
    const actsList = document.createElement('ol');
    actsList.className = 'acts compact';
    (entry.story.acts || []).forEach((act, index) => {
      const actLi = document.createElement('li');
      actLi.className = 'act';
      const kicker = document.createElement('p');
      kicker.className = 'act-kicker';
      kicker.textContent = `Act ${index + 1}`;
      const heading = document.createElement('h4');
      heading.className = 'act-title';
      heading.textContent = act.title || '';
      const body = document.createElement('p');
      body.className = 'act-text';
      body.textContent = act.text || '';
      actLi.append(kicker, heading, body);
      actsList.append(actLi);
    });
    const original = document.createElement('details');
    original.className = 'journal-original';
    const summary = document.createElement('summary');
    summary.textContent = 'Original dream text';
    const originalText = document.createElement('p');
    originalText.className = 'journal-original-text';
    originalText.textContent = entry.text;
    original.append(summary, originalText);
    panel.append(actsList, original);

    readBtn.addEventListener('click', () => {
      const open = panel.hidden;
      panel.hidden = !open;
      readBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      readBtn.textContent = open ? 'Hide story' : 'Read story';
      if (open) expanded.add(entry.id);
      else expanded.delete(entry.id);
    });
    posterBtn.addEventListener('click', () => openPosterDialog(entry));
    delBtn.addEventListener('click', () => {
      openConfirm({
        title: 'Delete this dream?',
        copy: `“${entry.story.title || MAX_TITLE_PLACEHOLDER}” will be removed from this browser. This cannot be undone.`,
        okLabel: 'Delete dream',
        onConfirm: () => {
          try {
            deleteEntry(storage, entry.id);
            expanded.delete(entry.id);
            entries = loadEntries(storage);
            refreshAfterEntriesChange();
            setJournalStatus('Dream deleted.');
            toast('Dream deleted.');
          } catch {
            setJournalStatus('Could not delete that dream. Please try again.', true);
          }
          els.tabs.journal.focus();
        }
      });
    });

    actions.append(readBtn, posterBtn, delBtn);
    li.append(head, chips, excerpt, actions, panel);
    return li;
  }

  function renderJournal() {
    const sorted = entries.slice().sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));
    els.journalList.replaceChildren();
    for (const entry of sorted) els.journalList.append(buildEntryCard(entry));
    const hasEntries = entries.length > 0;
    els.journalList.hidden = !hasEntries;
    els.journalEmpty.hidden = hasEntries;
    els.dangerZone.hidden = !hasEntries;
    els.journalCount.textContent = String(entries.length);
  }

  els.journalEmptyGo.addEventListener('click', () => goToCapture());

  // Export
  els.exportBtn.addEventListener('click', () => {
    if (entries.length === 0) {
      setJournalStatus('There are no dreams to export yet — save one first.');
      toast('No dreams to export yet.');
      return;
    }
    try {
      const json = exportData(storage);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sapna-studio-backup-${new Date().toISOString().slice(0, 10)}.json`;
      link.rel = 'noopener';
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      setJournalStatus(`Exported ${entries.length} dream${entries.length === 1 ? '' : 's'} as a JSON backup. AI settings and keys are never included.`);
      toast('Backup exported.');
    } catch {
      setJournalStatus('Could not create the backup in this browser.', true);
      toast('Export failed.');
    }
  });

  // Import
  els.importBtn.addEventListener('click', () => {
    els.importInput.value = '';
    els.importInput.click();
  });

  els.importInput.addEventListener('change', async () => {
    const file = els.importInput.files && els.importInput.files[0];
    els.importInput.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      setJournalStatus('Import failed: that file is larger than 2 MB and can’t be a Sapna Studio backup.', true);
      toast('Import failed — file too large.');
      return;
    }
    let text;
    try {
      text = await file.text();
    } catch {
      setJournalStatus('Import failed: the file could not be read.', true);
      toast('Import failed.');
      return;
    }
    let result;
    try {
      result = importEntries(storage, text);
    } catch {
      setJournalStatus('Import failed: the file could not be read as a Sapna Studio backup.', true);
      toast('Import failed.');
      return;
    }
    if (!result.ok) {
      const details = result.errors.slice(0, 3).join(' ');
      setJournalStatus(`Import failed — nothing was changed. ${details}`, true);
      toast('Import failed — nothing was changed.');
      return;
    }
    entries = loadEntries(storage);
    expanded.clear();
    refreshAfterEntriesChange();
    const skippedNote = result.skipped > 0 ? `, skipped ${result.skipped} already in your journal` : '';
    if (result.imported === 0) {
      setJournalStatus(`Nothing new to import — all ${result.skipped} dream${result.skipped === 1 ? ' is' : 's are'} already in your journal.`);
      toast('Those dreams are already in your journal.');
    } else {
      setJournalStatus(`Imported ${result.imported} dream${result.imported === 1 ? '' : 's'}${skippedNote}.`);
      toast(`Imported ${result.imported} dream${result.imported === 1 ? '' : 's'}.`);
    }
  });

  // Delete everything
  els.deleteAllBtn.addEventListener('click', () => {
    if (entries.length === 0) return;
    const count = entries.length;
    const hadKey = Boolean(settings.apiKey) || settings.provider !== 'local';
    openConfirm({
      title: 'Delete all data?',
      copy: `This removes all ${count} saved dream${count === 1 ? '' : 's'}${hadKey ? ' and your AI settings (including any saved key)' : ''} from this browser. Export a backup first if you want to keep your journal. This cannot be undone.`,
      okLabel: 'Delete everything',
      onConfirm: () => {
        try {
          clearAllData(storage);
          entries = loadEntries(storage);
          settings = loadSettings(storage);
          expanded.clear();
          if (draft && draft.savedId) {
            draft = null;
            els.result.hidden = true;
          }
          updateAiStatus();
          refreshAfterEntriesChange();
          setJournalStatus('All dreams and settings were deleted from this browser.');
          toast('All data deleted from this browser.');
        } catch {
          setJournalStatus('Could not delete all data. Please try again.', true);
        }
        els.tabs.journal.focus();
      }
    });
  });

  // -------------------------------------------------------------------------
  // Insights
  // -------------------------------------------------------------------------
  const svgEl = (tag, attrs = {}, text) => {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function renderMoodChart(series) {
    els.moodChart.replaceChildren();
    const chart = buildMoodChart(series, { width: 360, height: 214, padding: { top: 16, right: 14, bottom: 30, left: 34 } });
    const count = series.length;
    const svg = svgEl('svg', {
      viewBox: `0 0 ${chart.width} ${chart.height}`,
      class: 'mood-svg',
      role: 'img',
      'aria-label': `Line chart of dream mood across ${count} dream${count === 1 ? '' : 's'}, from heavy at the bottom to radiant at the top.`,
      preserveAspectRatio: 'xMidYMid meet'
    });
    const defs = svgEl('defs');
    const grad = svgEl('linearGradient', { id: 'mood-area-fill', x1: '0', y1: '0', x2: '0', y2: '1' });
    grad.append(
      svgEl('stop', { offset: '0%', 'stop-color': '#8B7CFF', 'stop-opacity': '0.45' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#8B7CFF', 'stop-opacity': '0.02' })
    );
    defs.append(grad);
    svg.append(defs);

    for (const tick of chart.ticks) {
      svg.append(svgEl('line', {
        x1: chart.plot.left, x2: chart.plot.right, y1: tick.y, y2: tick.y,
        class: tick.value === 0 ? 'chart-zero' : 'chart-gridline'
      }));
      const label = tick.value > 0 ? `+${tick.value}` : tick.value < 0 ? `−${Math.abs(tick.value)}` : '0';
      svg.append(svgEl('text', { x: chart.plot.left - 7, y: tick.y + 4, 'text-anchor': 'end', class: 'chart-tick' }, label));
    }

    if (chart.points.length > 0) {
      svg.append(svgEl('path', { d: chart.areaPath, class: 'chart-area', fill: 'url(#mood-area-fill)' }));
      svg.append(svgEl('path', { d: chart.linePath, class: 'chart-line', fill: 'none' }));
      for (const point of chart.points) {
        const dot = svgEl('circle', { cx: point.x, cy: point.y, r: 4.6, class: 'chart-dot', fill: moodColor(point.mood) });
        dot.append(svgEl('title', {}, `${formatDateTime(point.date)} — ${point.label || 'Dream'} (${formatMood(point.mood)})`));
        svg.append(dot);
      }
      const labelIndexes = new Set();
      if (chart.points.length <= 4) chart.points.forEach((point) => labelIndexes.add(point.index));
      else {
        labelIndexes.add(0);
        labelIndexes.add(Math.floor((chart.points.length - 1) / 2));
        labelIndexes.add(chart.points.length - 1);
      }
      for (const index of labelIndexes) {
        const point = chart.points[index];
        const isFirst = index === 0;
        const isLast = index === chart.points.length - 1;
        let anchor = 'middle';
        let x = point.x;
        if (chart.points.length > 1 && isFirst) { anchor = 'start'; x = Math.max(chart.plot.left - 2, point.x - 4); }
        if (chart.points.length > 1 && isLast) { anchor = 'end'; x = Math.min(chart.plot.right + 2, point.x + 4); }
        svg.append(svgEl('text', { x, y: chart.height - 8, 'text-anchor': anchor, class: 'chart-axis-label' }, formatDateShort(point.date)));
      }
    }
    els.moodChart.append(svg);
  }

  function renderBarList(listEl, items, emptyText) {
    listEl.replaceChildren();
    if (!items || items.length === 0) {
      const li = document.createElement('li');
      li.className = 'bar-empty';
      li.textContent = emptyText;
      listEl.append(li);
      return;
    }
    const max = Math.max(...items.map((item) => item.count), 1);
    for (const item of items) {
      const li = document.createElement('li');
      li.className = 'bar-row';
      const top = document.createElement('div');
      top.className = 'bar-top';
      const label = document.createElement('span');
      label.className = 'bar-label';
      label.textContent = item.label;
      const countEl = document.createElement('span');
      countEl.className = 'bar-count';
      countEl.textContent = `${item.count} dream${item.count === 1 ? '' : 's'} · ${item.share}%`;
      top.append(label, countEl);
      const track = document.createElement('div');
      track.className = 'bar-track';
      const fill = document.createElement('span');
      fill.className = 'bar-fill';
      fill.style.width = `${Math.max(6, Math.round((item.count / max) * 100))}%`;
      track.append(fill);
      li.append(top, track);
      listEl.append(li);
    }
  }

  function renderInsights() {
    const p = computePatterns(entries);
    const count = p.count;
    els.insightsPill.textContent = p.locked ? `${p.remaining} to unlock` : 'Unlocked';
    els.insightsLocked.hidden = !p.locked;
    els.insightsContent.hidden = p.locked;

    if (p.locked) {
      if (count === 0) {
        els.lockedCopy.textContent = 'You haven’t saved any dreams yet. Save 3 dreams and Sapna Studio will gently surface the symbols, people and feelings that keep returning.';
        els.lockedHint.textContent = 'Each dream you save brings the patterns into focus.';
      } else {
        els.lockedCopy.textContent = `You have saved ${count} of ${p.unlockAt} dream${count === 1 ? '' : 's'}. ${p.remaining === 1 ? 'One more dream and your patterns will appear.' : `${p.remaining} more dreams and your patterns will appear.`}`;
        els.lockedHint.textContent = 'Your saved dreams are ready — just a little more to see the patterns.';
      }
      els.unlockProgress.setAttribute('aria-valuenow', String(count));
      els.unlockProgress.setAttribute('aria-valuemax', String(p.unlockAt));
      els.unlockBar.style.width = `${Math.round(p.progress * 100)}%`;
      return;
    }

    const average = Number.isFinite(p.moodAverage) ? p.moodAverage : 0;
    els.insightMoodLabel.textContent = moodLabelFor(average);
    els.insightMoodScore.textContent = formatMood(average);
    const delta = formatMood(p.moodDelta);
    let trendCopy;
    if (p.moodTrend === 'brighter') trendCopy = `Your dreams have felt brighter lately (${delta} vs earlier).`;
    else if (p.moodTrend === 'heavier') trendCopy = `Your dreams have felt heavier lately (${delta} vs earlier) — be gentle with yourself.`;
    else trendCopy = `Your dreams have felt fairly steady lately (${delta} vs earlier).`;
    els.insightMoodTrend.textContent = `${trendCopy} Average across ${count} saved dream${count === 1 ? '' : 's'}.`;
    if (els.moodSummary) els.moodSummary.dataset.trend = p.moodTrend;

    els.insightSentences.replaceChildren();
    p.insights.forEach((sentence) => {
      const li = document.createElement('li');
      li.textContent = sentence;
      els.insightSentences.append(li);
    });

    renderMoodChart(p.moodSeries);
    renderBarList(els.patternThemes, p.themes, 'No recurring themes yet — keep writing.');
    renderBarList(els.patternPeople, p.people, 'No people or figures recognised yet.');
    renderBarList(els.patternPlaces, p.places, 'No places recognised yet.');
    renderBarList(els.patternEmotions, p.emotions, 'No emotions recognised yet — describing how you felt helps.');
  }

  els.lockedGo.addEventListener('click', () => goToCapture());

  // -------------------------------------------------------------------------
  // Settings dialog
  // -------------------------------------------------------------------------
  function showSettingsError(message) {
    els.settingsError.textContent = message;
    els.settingsError.hidden = false;
  }

  function hideSettingsError() {
    els.settingsError.hidden = true;
    els.settingsError.textContent = '';
  }

  function syncSettingsFields() {
    const provider = els.aiProvider.value;
    const isLocal = provider === 'local';
    els.aiKeyField.hidden = isLocal;
    els.aiModelField.hidden = isLocal;
    const info = AI_PROVIDERS[provider] || AI_PROVIDERS.local;
    els.aiModel.placeholder = info.defaultModel || 'Default model';
    const hasSavedKey = !isLocal && settings.provider === provider && Boolean(settings.apiKey);
    if (hasSavedKey) {
      els.aiKey.placeholder = '••••••••••••  (saved — leave blank to keep)';
      els.keyState.textContent = 'A key is saved on this device for this provider.';
    } else if (!isLocal && settings.apiKey) {
      els.aiKey.placeholder = provider === 'anthropic' ? 'sk-ant-…' : 'AIza…';
      els.keyState.textContent = 'Your saved key belongs to a different provider — paste one for this provider or switch back.';
    } else {
      els.aiKey.placeholder = provider === 'anthropic' ? 'sk-ant-…' : 'AIza…';
      els.keyState.textContent = isLocal ? '' : 'No key saved yet.';
    }
  }

  function openSettings() {
    hideSettingsError();
    els.aiProvider.value = settings.provider;
    els.aiLanguage.value = settings.language || 'en';
    els.aiModel.value = settings.model || '';
    els.aiKey.value = '';
    els.aiKey.type = 'password';
    els.toggleKey.setAttribute('aria-pressed', 'false');
    els.toggleKey.textContent = 'Show';
    syncSettingsFields();
    openDialog(els.settingsDialog);
  }

  els.openSettings.addEventListener('click', openSettings);
  els.settingsClose.addEventListener('click', () => closeDialog(els.settingsDialog));
  els.settingsCancel.addEventListener('click', () => closeDialog(els.settingsDialog));
  els.settingsDialog.addEventListener('close', hideSettingsError);
  els.aiProvider.addEventListener('change', () => {
    hideSettingsError();
    syncSettingsFields();
  });
  els.toggleKey.addEventListener('click', () => {
    const show = els.aiKey.type === 'password';
    els.aiKey.type = show ? 'text' : 'password';
    els.toggleKey.setAttribute('aria-pressed', show ? 'true' : 'false');
    els.toggleKey.textContent = show ? 'Hide' : 'Show';
  });

  els.settingsForm.addEventListener('submit', (event) => {
    event.preventDefault();
    hideSettingsError();
    const provider = ['local', 'gemini', 'anthropic'].includes(els.aiProvider.value) ? els.aiProvider.value : 'local';
    const language = ['en', 'hi', 'kn'].includes(els.aiLanguage.value) ? els.aiLanguage.value : 'en';
    const typedKey = els.aiKey.value.trim();
    const model = els.aiModel.value.trim();
    let apiKey = '';
    if (provider !== 'local') {
      if (typedKey) apiKey = typedKey;
      else if (settings.provider === provider && settings.apiKey) apiKey = settings.apiKey;
      else {
        const name = provider === 'gemini' ? 'Google Gemini' : 'Anthropic Claude';
        showSettingsError(`Paste your ${name} API key to turn on AI stories. Prefer offline? Choose “Local engine only”.`);
        els.aiKey.focus();
        return;
      }
      if (/\s/.test(apiKey) || /[\u0000-\u001F\u007F]/.test(apiKey)) {
        showSettingsError('That API key contains spaces or odd characters — check that you copied the whole key.');
        els.aiKey.focus();
        return;
      }
      if (apiKey.length < 8 || apiKey.length > 300) {
        showSettingsError('That API key doesn’t look right. Paste the full key from your provider.');
        els.aiKey.focus();
        return;
      }
      if (model && !AI_MODEL_PATTERN.test(model)) {
        showSettingsError('Model names can only use letters, numbers, dots, dashes and underscores (for example gemini-2.5-flash).');
        els.aiModel.focus();
        return;
      }
    }
    let saved;
    try {
      saved = saveSettings(storage, { provider, apiKey, model: provider === 'local' ? '' : model, language });
    } catch {
      showSettingsError('Could not save settings in this browser. Storage may be full or blocked.');
      return;
    }
    settings = saved;
    updateAiStatus();
    els.aiKey.value = '';
    closeDialog(els.settingsDialog);
    toast(provider === 'local'
      ? 'Using the local story engine. No network calls.'
      : `AI story mode is on: ${AI_PROVIDERS[provider].label}, ${languageName(language)}.`);
  });

  els.settingsRemove.addEventListener('click', () => {
    try {
      const saved = clearSettings(storage);
      settings = saved;
      updateAiStatus();
      els.aiKey.value = '';
      closeDialog(els.settingsDialog);
      toast('AI mode is off and the saved key was removed from this browser.');
    } catch {
      showSettingsError('Could not remove the saved key. Please try again.');
    }
  });

  // -------------------------------------------------------------------------
  // Boot
  // -------------------------------------------------------------------------
  initSpeech();
  updateCounter();
  updateAiStatus();
  refreshAfterEntriesChange();
  setView(viewFromHash(), { updateHash: false });

  // Register the service worker for offline use (http/https only).
  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is a progressive enhancement */ });
    });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
else init();
