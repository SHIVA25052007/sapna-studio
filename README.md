# Sapna Studio

**A private, offline-first dream journal that turns your dreams into a three-act story, a shareable poster and gentle pattern insights — right in your browser.**

[![Live demo](https://img.shields.io/badge/live%20demo-shiva25052007.github.io%2Fsapna--studio-F2B866?style=for-the-badge)](https://shiva25052007.github.io/sapna-studio/)
[![License: MIT](https://img.shields.io/badge/license-MIT-5ED3C8?style=for-the-badge)](LICENSE)
[![Tests](https://img.shields.io/badge/tests-68%20passing-8B7CFF?style=for-the-badge)](#tests)

Built for **Hackathon 2026 by Intern & Hackathon (AI + Web)**.

> **Try it live:** <https://shiva25052007.github.io/sapna-studio/> — no sign-up, no install, works offline after the first visit. Tap **Try an example dream**, then **Weave my dream**.

---

## Demo video

[![Play the Sapna Studio demo video (1:47)](docs/video-cover.png)](https://shiva25052007.github.io/sapna-studio/docs/sapna-studio-demo.mp4)

**1 min 47 s · 1440×810 · captioned, with ambient music.** The full walkthrough: catch a dream (or try an example) → deterministic analysis → three-act story → 1080 × 1350 poster → save three dreams → insights unlock with a mood chart → journal → optional AI settings.

Stream it: <https://shiva25052007.github.io/sapna-studio/docs/sapna-studio-demo.mp4> · the 15 MB file lives in [`docs/sapna-studio-demo.mp4`](docs/sapna-studio-demo.mp4) and is attached to the [v1.0.0 release](https://github.com/SHIVA25052007/sapna-studio/releases/tag/v1.0.0).

---

## The problem

Most of us forget our dreams within minutes of waking. The ones we do remember arrive as fragments — a river, a face, a feeling of falling — and writing them into a notes app rarely helps us see what keeps returning.

Dream journaling is a known reflective practice, but existing tools usually ask for an account, sync your most private inner life to a server, or stop at a blank text box. **Sapna** (Hindi for *dream*) Studio takes a different stance:

- **Private by default** — everything is processed and stored on your device.
- **Creative, not clinical** — a dream becomes a small story and a poster worth keeping, not a diagnosis.
- **Patterns over time** — after three saved dreams, gentle insights surface recurring themes, people, places and feelings.

---

## Screenshots

| Weave a dream: three-act story + 1080 × 1350 poster | Insights unlock after three saved dreams |
| --- | --- |
| ![Story and poster for an example dream](docs/story-poster.png) | ![Insights view with mood chart and pattern bars](docs/insights.png) |

| Capture screen | Saved dreams journal |
| --- | --- |
| ![Capture screen with example dream and result](docs/capture.png) | ![Journal with three saved dreams](docs/journal.png) |

<details>
<summary>Mobile view (390 px)</summary>

<p>
  <img src="docs/mobile-capture.png" alt="Sapna Studio on a 390px mobile screen" width="300">
  <img src="docs/mobile-story.png" alt="Dream story on a 390px mobile screen" width="300">
</p>

</details>

---

## Features

### 1. Capture — text or voice
- A distraction-free writing box (up to 4,000 characters) with a live character counter.
- **Optional voice typing** using the browser's Web Speech API, with English, Hindi and Kannada voice languages. The microphone button stays hidden when the browser doesn't support speech recognition.
- **"Try an example dream"** cycles through four hand-written dreams so you can see the whole app in seconds.
- Everything is processed instantly — nothing waits on a network.

### 2. Understand — a deterministic dream analyzer
- A built-in lexicon of **1,236 terms** (English plus transliterated and native-script Hindi and Kannada words) across:
  - **19 themes** — water, flying, falling, school, exams, home, forest, roads, animals, being chased, loss, celebration, work, money, health, spiritual, technology, fire, storms
  - **14 people groups** — mother, father, parents, sibling, grandparent, family, friend, partner, child, stranger, teacher, doctor
  - **10 places** (the strongest becomes the dream's *setting*) and **10 emotions**
- Produces a structured, explainable result: themes, symbols with counts, people, places, emotions, a **mood score from −1 (heavy) to +1 (radiant)** with a label (Heavy → Radiant) and the dominant setting.
- Pure and deterministic: the same dream always produces the same analysis.

### 3. Story — a three-act narrative
- Turns any dream into a short story with a title and three acts: **Beginning**, **The Turn** and **Waking**.
- Templates are chosen deterministically from the dream's own themes, symbols, people, setting and mood — "annotated" by the analysis.
- **Optional AI mode** (bring your own key): with a Google Gemini or Anthropic Claude key, AI can rewrite the story in **English, Hindi or Kannada**. Any error, timeout or missing key quietly falls back to the local engine with a clear note. AI mode is never required.

### 4. Poster — 1080 × 1350 canvas art
- Every dream gets a share-ready poster drawn locally on `<canvas>`:
  - a sky gradient that shifts from starry night to warm sunrise based on mood
  - seeded stars, nebula glow and a **moon for heavier dreams / sun for brighter ones**
  - a scenery silhouette that matches the dream's setting (waterside, forest, city, home, school, road, temple, hospital, garden, workplace)
  - line-art **motifs for the top two themes**
  - the dream's title, a two-line excerpt, the date and the **Sapna Studio** wordmark
- Download as PNG, or use the **Web Share API** where the browser supports sharing files.

### 5. Journal & insights
- Every saved dream is stored in `localStorage` on your device and listed in the **Journal**, where you can re-read the story, open the poster, expand the original text, or delete an entry.
- **Insights unlock after 3 saved dreams** — before that, a gentle progress state shows how many more dreams are needed.
  - Top themes, people, places and emotions counted per dream (not per mention) with counts and shares.
  - An average mood score and a **mood-over-time SVG chart** drawn with `createElementNS`.
  - Plain-language observations such as *"Water appeared in 4 of your last 7 dreams."* or *"Your dreams have felt brighter lately."*
- **Export JSON** gives you a complete backup of your dreams (never your AI settings or keys).
- **Import JSON** is strictly validated before anything changes.
- **Delete all data** removes every dream and setting from the browser after an explicit confirmation.

### 6. Privacy & accessibility
- No accounts, no analytics, no cookies, no tracking, no server of our own.
- **Zero network calls** unless you deliberately turn on AI mode. With AI mode on, your dream text and a short analysis go directly from your browser to the provider you chose.
- Strict **Content-Security-Policy** meta tag (`script-src 'self'`, `connect-src` limited to Gemini/Anthropic, `object-src 'none'`, `form-action 'none'`, …).
- All user-provided text is rendered with `textContent` / `value` — **never** `innerHTML` — so dream text cannot inject HTML or scripts.
- Keyboard-friendly tabs (arrow keys, Home/End), labelled controls, visible gold focus rings, `aria-live` result announcements, semantic landmarks and a skip link.
- Dark, AA-contrast palette (`#0B1026` night background, `#8B7CFF` violet, `#F2B866` gold, `#5ED3C8` teal) and `prefers-reduced-motion` support.
- Installable **PWA**: web app manifest, maskable icons and a service worker that caches the app shell (same-origin GET requests only) for offline use.

> **A gentle note:** Not a medical or diagnostic tool. If a dream is distressing, talk to someone you trust.

---

## Architecture

```mermaid
flowchart LR
  subgraph Device["Your device — browser only"]
    UI["Capture UI<br/>text · voice · examples"] --> AN["analyzer.js<br/>lexicon → themes, symbols, people,<br/>places, emotions, mood, setting"]
    AN --> ST["story.js<br/>deterministic 3-act story"]
    AN --> PO["poster.js<br/>1080×1350 canvas poster"]
    ST --> PO
    ST --> DB[("store.js → localStorage<br/>journal + settings")]
    PO --> DB
    DB --> PA["patterns.js<br/>counts · mood chart · share sentences"]
    DB --> JR["Journal & Insights UI<br/>read · poster · import/export · delete"]
  end

  ST -.->|"only if AI mode is ON<br/>with your own key"| AI["Gemini / Anthropic API<br/>direct browser request"]
```

**No build step, no framework, no dependencies.** The app is plain HTML, CSS and native ES modules served as static files (GitHub Pages). The same modules are imported directly by Node's built-in test runner.

### Project structure

```
index.html              App shell, dialogs, CSP meta tag, all views
css/styles.css          Mobile-first dark dreamy theme
js/
  lexicon.js            1,236-term lexicon: themes, people, places, emotions, valence
  analyzer.js           analyzeDream(), describeAnalysis(), hashString()
  story-data.js         Story templates, title banks, localized act titles
  story.js              generateStory(), weaveStory() (AI + local fallback)
  ai.js                 Gemini / Anthropic request building + response parsing
  poster.js             1080×1350 poster renderer, palette, excerpt, download/share
  poster-motifs.js      Line-art motif per theme
  store.js              Validated localStorage CRUD, export, strict import, settings
  patterns.js           Insights, counts, share sentences, mood chart geometry
  speech.js             Web Speech API wrapper (optional voice input)
  examples.js           Four example dreams
  app.js                UI controller: tabs, capture, result, journal, insights, dialogs
manifest.webmanifest    PWA metadata and icons
sw.js                   Service worker (network-first, same-origin only)
favicon.svg, icons/     App icons (192, 512, maskable 512)
scripts/serve.js        Tiny zero-dependency static server for `npm start`
scripts/make-icons.ps1  PowerShell script that generated the PNG icons
tests/                  node:test suites (68 tests)
docs/                   Screenshots, video cover and demo video (sapna-studio-demo.mp4)
.github/workflows/ci.yml  CI on Node 18, 20 and 22
```

---

## How it works

### Dream analysis
`analyzeDream(text)` normalizes the text (Unicode NFC, case-folding, punctuation stripping) and matches it against compiled word-boundary regexes for each lexicon group. Every group gets a count and the individual matched words are kept as symbols. Mood is the valence-weighted average of matched emotion words, or a discounted prior from theme valence when no emotion words appear, clamped to `[−1, 1]`. The most frequent place group becomes the setting; if no place matches, the setting is *"Shifting landscape"*.

### Story weaving
`generateStory(text, analysis)` picks a title from mood- and theme-aware word banks, then fills three acts from deterministic phrase templates. A hash of the dream text selects among template variants, so the same dream always yields the same story while different dreams get different phrasing. The local engine writes in English; AI mode can write in Hindi or Kannada.

`weaveStory({ text, analysis, settings })` is the only network-aware path. If AI mode is off it returns the local story. If it is on, it calls `generateAiStory()`; any error (bad key, quota, timeout, malformed JSON, offline) is caught and the local story is returned along with `aiError`, which the UI shows as a gentle warning.

### Poster rendering
`renderPoster(canvas, entry)` paints five layers on a 1080 × 1350 canvas: sky gradient, nebula + seeded stars (seeded by a FNV-1a hash of the dream so it's reproducible), sun or moon with glow, scenery silhouette plus theme motifs, and finally a dark scrim with the setting/mood eyebrow, fitted title, two-line excerpt and footer. Rendering is self-contained — no images, no fonts to download, no network.

### Patterns
`computePatterns(entries)` sorts entries by date, looks at the most recent 7 dreams for share sentences and the overall journal for top lists. A mood trend compares the latest half-window with the earlier half; changes within ±0.12 are reported as steady. `buildMoodChart()` returns pure SVG geometry (points, line path, area path, ticks) so it can be tested in Node and drawn with `createElementNS` in the browser.

### Storage & strict import validation
| localStorage key | Contents |
| --- | --- |
| `sapna-studio:entries:v1` | Array of canonical entries: `{ id, date, text, analysis, story }` |
| `sapna-studio:settings:v1` | `{ provider, apiKey, model, language }` — never exported |

Imports are checked field by field before anything is written:

1. Payload must be valid JSON under 2 MB and a plain object with exactly `app: "Sapna Studio"`, `schemaVersion: 1`, an ISO-8601 `exportedAt` and an `entries` array (max 500).
2. No unknown keys at any level, protecting against prototype-pollution tricks (`__proto__`, `constructor`, `prototype` are rejected too).
3. Each entry must have a safe id, real ISO-8601 date, 1–4,000 characters of text, a fully formed `analysis` (version, word/char counts, mood in `[−1, 1]`, valid mood label, bounded group lists and symbols) and a `story` with a title, 1–3 valid acts in the order beginning → turn → waking, a known engine and a known language. Duplicate ids are rejected.
4. Imports merge into the existing journal: identical entries are skipped, entries with the same id but different content replace the old version, and the journal is re-sorted by date. Invalid files leave storage untouched.

Corrupt or hand-edited localStorage rows are skipped individually when loading, so one bad row can't break the journal.

---

## Privacy & AI mode

Sapna Studio has **no backend**. Your journal lives in this browser's `localStorage` and nowhere else.

- **Local mode (default):** no network requests are made by the app at all. The sky, icons, fonts and poster are generated locally.
- **Optional AI mode:** open **AI settings**, choose Google Gemini or Anthropic Claude, and paste your own API key. The dialog explains exactly what happens:
  - The key is saved only in this browser's local storage on this device and is never included in exports.
  - When you weave a story, your dream text and the short analysis summary are sent directly from your browser to that provider. That is the only network request the app makes.
  - If the request fails for any reason, the local engine writes the story instead and the app tells you so.
  - On a shared device, leave AI mode off.
- The AI badge in the header always shows whether you are on **Local engine** or **AI**.
- `connect-src` in the CSP allows only `'self'`, `https://generativelanguage.googleapis.com` and `https://api.anthropic.com`.
- The original dream text, the story and the poster never leave your device through Sapna Studio itself.

---

## Run locally

Requirements: **Node.js 18+** (only for the tests and the tiny preview server). There is nothing to install or build.

```bash
# 1. Preview the app
npm start
# → http://localhost:4173/

# (or use any static file server, e.g.)
python -m http.server 4173
```

Open the printed URL in a modern browser. A secure context (`localhost` or HTTPS) is needed for the service worker and microphone.

```bash
# 2. Run the test suite
npm test
```

> On Windows PowerShell, if `npm` is blocked by the execution policy, run `npm.cmd test` / `npm.cmd start`.

### Deploying

The app is static: push the repository to GitHub and serve it with GitHub Pages from the `main` branch root. All asset URLs are relative, so it also works from any sub-path.

---

## Tests

`npm test` runs **68 tests** with Node's built-in test runner on Node 18+ (CI runs the same suite on Node 18, 20 and 22). No test dependencies.

| Suite | Tests | What it covers |
| --- | --- | --- |
| `tests/analyzer.test.js` | 14 | Lexicon integrity, normalization, theme/people/place/emotion extraction, valence-weighted mood and fallbacks, mood labels, word-boundary edge cases, Hindi/Kannada terms, determinism, the documented example dream |
| `tests/story.test.js` | 13 | Three-act structure, deterministic output, title generation, template variation, local fallback through `weaveStory`, plain-text export |
| `tests/ai.test.js` | 11 | Provider request shape (Gemini + Anthropic), prompt content, model validation, response parsing, language handling, error cases |
| `tests/patterns.test.js` | 10 | Lock until 3 dreams, per-dream counting, top-list ordering, share sentences (`"Water appeared in 4 of your last 7 dreams."`), 7-dream window, mood trend, SVG chart geometry |
| `tests/store.test.js` | 13 | Canonical entries, persistence, corrupt-storage tolerance, export excluding secrets, strict import validation, merge/dedupe, settings sanitization, clear-all |
| `tests/poster.test.js` | 7 | 1080×1350 size, mood palettes, sun/moon thresholds, excerpt trimming, filename slugs, renderer smoke tests across every setting, theme motif and mood |
| **Total** | **68** | |

The UI was additionally verified end-to-end in headless Chrome (Playwright): example dream → story → PNG download → save three dreams → insights unlock → journal expand & poster dialog → export → delete all → import (valid, duplicate, malformed) → XSS payload rendered as text → AI settings validation → simulated AI outage fallback → keyboard tabs → offline reload via service worker.

---

## Limitations

- **Not a medical or diagnostic tool.** Themes, moods and patterns are simple lexicon statistics meant for reflection and creativity; they are not therapy, advice or a clinical assessment.
- **Local stories are in English.** The analyzer recognises many Hindi and Kannada words (native script and transliterated), but writing a story in Hindi or Kannada requires optional AI mode.
- **Lexicon coverage is finite.** Symbolic or unusual dreams may match few entries; the story engine handles this gracefully with generic templates, but insights stay sparse until more dreams are saved.
- **Voice input depends on the browser.** It uses the Web Speech API and is hidden where unsupported (for example Firefox); in Chrome/Edge the browser's speech service may require a connection.
- **Device-local storage.** The journal lives in one browser profile with a 500-dream cap. Clearing site data deletes dreams unless you exported a backup; there is no sync across devices.
- **AI keys in local storage.** A key saved in a shared browser profile can be read by anyone using that profile. Use a restricted key and turn AI mode off on shared devices.
- **Poster fonts use system fonts.** Hindi and Kannada titles rely on fonts installed on the viewing device, so rendering can vary slightly.
- **No real payment, account or cloud features** — by design.

---

## Roadmap

- [ ] Encrypted, password-protected backup files
- [ ] Local-language story templates (Hindi and Kannada) without needing AI
- [ ] Search, tags and calendar browsing in the journal
- [ ] Multiple poster styles and a 9:16 story format
- [ ] Weekly and monthly reflection recaps
- [ ] Share-target support in the installed PWA (share text into Sapna Studio)
- [ ] Optional on-device language model experiments for private AI stories
- [ ] Optional end-to-end encrypted sync for people who want it

---

## License

[MIT](LICENSE) © 2026 Shivaprasad.

*Sapna Studio is not a medical or diagnostic tool. If a dream is distressing, talk to someone you trust.*
