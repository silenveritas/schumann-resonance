# Schumann Resonance Live Indonesia Implementation Plan

> Historical implementation plan. See the repository README for current hosting requirements. Code samples retain the original Indonesian interface text.

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an Indonesian-language static page with a live Schumann Resonance spectrogram, automatic refresh, source status, a short daily summary, and clear fallbacks when external sources fail.

**Architecture:** A small static site uses `index.html` for dashboard structure, `styles.css` for a responsive observatory-style interface, and `app.js` for image refresh, interface state, and supporting data. Extract testable logic into pure functions that can run under `node --test` without a backend or an additional framework.

**Tech Stack:** HTML5, CSS3, vanilla JavaScript, Node built-in test runner (`node --test`)

---

## File Structure

- Create: `G:/SILENVERITAS/PROJECT/SR/index.html`
  Responsibility: dashboard structure, status containers, spectrogram area, summary and educational panels, and action buttons.
- Create: `G:/SILENVERITAS/PROJECT/SR/styles.css`
  Responsibility: responsive layout, observatory styling, status badges, information cards, and loading/error states.
- Create: `G:/SILENVERITAS/PROJECT/SR/app.js`
  Responsibility: data-source configuration, spectrogram refresh, status rendering, supporting-data fallbacks, and interface initialization.
- Create: `G:/SILENVERITAS/PROJECT/SR/tests/app.test.js`
  Responsibility: test pure functions, including cache-busting URLs, source-status mapping, and Indonesian summary generation.
- Create: `G:/SILENVERITAS/PROJECT/SR/package.json`
  Responsibility: provide a `test` script using the built-in Node test runner without external dependencies.

## Version Control Note

At the time of this plan, the workspace is not a Git repository. Each “Commit” step below therefore serves as a local verification checkpoint. Suggested commit commands are included for use if Git is initialized later.

### Task 1: Set up the test harness and basic utilities

**Files:**
- Create: `G:/SILENVERITAS/PROJECT/SR/package.json`
- Create: `G:/SILENVERITAS/PROJECT/SR/tests/app.test.js`
- Create: `G:/SILENVERITAS/PROJECT/SR/app.js`

- [ ] **Step 1: Write the failing test**

```js
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildLiveImageUrl,
  deriveFeedStatus,
  buildDailySummary,
} from '../app.js';

test('buildLiveImageUrl menambahkan cache buster timestamp ke URL feed', () => {
  const result = buildLiveImageUrl('https://example.com/live.png', 1710000000000);
  assert.equal(
    result,
    'https://example.com/live.png?ts=1710000000000',
  );
});

test('deriveFeedStatus mengembalikan live jika gambar berhasil dimuat', () => {
  const result = deriveFeedStatus({ loading: false, error: '', lastUpdated: 1710000000000 });
  assert.deepEqual(result, {
    label: 'Live',
    tone: 'live',
  });
});

test('buildDailySummary menghasilkan ringkasan bahasa Indonesia untuk kondisi live', () => {
  const result = buildDailySummary({
    feedOk: true,
    ageMinutes: 2,
    kpLabel: 'Tenang',
  });

  assert.match(result.title, /Hari ini/i);
  assert.match(result.body, /aktivitas/i);
  assert.match(result.body, /Kp/i);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.js`
Expected: FAIL with an import error such as `The requested module '../app.js' does not provide an export named 'buildDailySummary'`

- [ ] **Step 3: Write minimal implementation**

```js
const DEFAULT_FEED_URL = 'https://example.com/live.png';

export function buildLiveImageUrl(baseUrl, timestamp = Date.now()) {
  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}ts=${timestamp}`;
}

export function deriveFeedStatus({ loading, error, lastUpdated }) {
  if (loading) {
    return { label: 'Memuat', tone: 'loading' };
  }

  if (error) {
    return { label: 'Sumber Bermasalah', tone: 'error' };
  }

  if (lastUpdated) {
    return { label: 'Live', tone: 'live' };
  }

  return { label: 'Menunggu', tone: 'idle' };
}

export function buildDailySummary({ feedOk, ageMinutes, kpLabel }) {
  if (!feedOk) {
    return {
      title: 'Hari ini',
      body: 'Sumber live sedang bermasalah, tetapi panel edukasi dan referensi harmonik tetap tersedia.',
    };
  }

  return {
    title: 'Hari ini',
    body: `Grafik menunjukkan aktivitas yang sedang dipantau secara live. Pembaruan terakhir sekitar ${ageMinutes} menit lalu dengan kondisi Kp ${kpLabel}.`,
  };
}

function init() {
  return { defaultFeedUrl: DEFAULT_FEED_URL };
}

if (typeof window !== 'undefined') {
  window.srApp = init();
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/app.test.js`
Expected: all 3 tests PASS

- [ ] **Step 5: Checkpoint**

Run:

```bash
dir G:\SILENVERITAS\PROJECT\SR
```

Expected: `app.js`, `package.json`, and the `tests` directory exist.

If git is initialized later:

```bash
git add app.js package.json tests/app.test.js
git commit -m "test: add core live feed utility coverage"
```

### Task 2: Build the Indonesian dashboard HTML structure

**Files:**
- Modify: `G:/SILENVERITAS/PROJECT/SR/tests/app.test.js`
- Modify: `G:/SILENVERITAS/PROJECT/SR/app.js`
- Create: `G:/SILENVERITAS/PROJECT/SR/index.html`

- [ ] **Step 1: Write the failing test**

Add a test confirming that source and label formatters produce values ready for HTML rendering:

```js
test('buildSourceMeta menghasilkan label sumber yang manusiawi', () => {
  const result = buildSourceMeta({
    name: 'Tomsk Monitor',
    cadenceMinutes: 3,
  });

  assert.deepEqual(result, {
    sourceLabel: 'Sumber: Tomsk Monitor',
    cadenceLabel: 'Pembaruan sekitar tiap 3 menit',
  });
});
```

Add these imports:

```js
import {
  buildLiveImageUrl,
  deriveFeedStatus,
  buildDailySummary,
  buildSourceMeta,
} from '../app.js';
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.js`
Expected: FAIL because `buildSourceMeta` is not yet exported

- [ ] **Step 3: Write minimal implementation**

Add a function to `app.js`:

```js
export function buildSourceMeta({ name, cadenceMinutes }) {
  return {
    sourceLabel: `Sumber: ${name}`,
    cadenceLabel: `Pembaruan sekitar tiap ${cadenceMinutes} menit`,
  };
}
```

Create `index.html`:

```html
<!DOCTYPE html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Schumann Resonance Live Indonesia</title>
    <meta
      name="description"
      content="Pantau grafik Schumann Resonance live dalam bahasa Indonesia dengan ringkasan harian, status sumber, dan penjelasan yang mudah dipahami."
    />
    <link rel="stylesheet" href="./styles.css" />
  </head>
  <body>
    <main class="page-shell">
      <section class="hero">
        <p class="eyebrow">Monitor Elektromagnetik Bumi</p>
        <h1>Schumann Resonance Live Indonesia</h1>
        <p class="hero-copy">
          Pantau spectrogram Schumann Resonance secara live dengan penjelasan yang
          ringkas, informatif, dan mudah dibaca.
        </p>
        <div class="hero-status">
          <span id="feed-status" class="status-badge status-idle">Menunggu</span>
          <span id="last-updated" class="status-meta">Belum ada pembaruan</span>
        </div>
        <div class="hero-actions">
          <button id="refresh-button" type="button">Muat Ulang</button>
          <a id="source-link" href="#" target="_blank" rel="noreferrer">Lihat Sumber</a>
        </div>
      </section>

      <section class="dashboard-grid">
        <article class="panel panel-visual">
          <div class="panel-heading">
            <div>
              <p class="panel-label">Grafik Live</p>
              <h2>Spectrogram Hari Ini</h2>
            </div>
            <p id="source-meta" class="panel-meta">Menyiapkan sumber data</p>
          </div>
          <div id="visual-state" class="visual-state">Memuat feed live...</div>
          <img
            id="live-image"
            class="live-image"
            alt="Spectrogram live Schumann Resonance"
          />
          <p class="panel-note">
            Data utama berasal dari monitor publik dan diperbarui berkala untuk tujuan
            edukasi.
          </p>
        </article>

        <article class="panel">
          <p class="panel-label">Ringkasan Hari Ini</p>
          <h2 id="summary-title">Hari ini</h2>
          <p id="summary-body">
            Menunggu data live agar ringkasan harian bisa ditampilkan.
          </p>
        </article>

        <article class="panel">
          <p class="panel-label">Harmonik Referensi</p>
          <ul class="harmonic-list">
            <li>7.83 Hz · Fundamental</li>
            <li>14.3 Hz · Harmonik ke-2</li>
            <li>20.8 Hz · Harmonik ke-3</li>
            <li>27.3 Hz · Harmonik ke-4</li>
            <li>33.8 Hz · Harmonik ke-5</li>
          </ul>
        </article>

        <article class="panel">
          <p class="panel-label">Cara Membaca</p>
          <p>
            Warna yang lebih terang biasanya menunjukkan intensitas sinyal yang lebih
            menonjol. Garis horizontal menandakan pita harmonik utama, sementara
            lonjakan vertikal dapat menunjukkan impuls sesaat pada spektrum.
          </p>
        </article>
      </section>
    </main>

    <script type="module" src="./app.js"></script>
  </body>
</html>
```

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/app.test.js`
Expected: all tests PASS, including `buildSourceMeta`

- [ ] **Step 5: Checkpoint**

Run:

```bash
Get-Content G:\SILENVERITAS\PROJECT\SR\index.html
```

Expected: the file contains `Schumann Resonance Live Indonesia`, `feed-status`, `live-image`, and `summary-body`

If git is initialized later:

```bash
git add app.js index.html tests/app.test.js
git commit -m "feat: add indonesia live dashboard structure"
```

### Task 3: Add responsive observatory styling

**Files:**
- Create: `G:/SILENVERITAS/PROJECT/SR/styles.css`
- Modify: `G:/SILENVERITAS/PROJECT/SR/index.html`

- [ ] **Step 1: Write the failing test**

Add a simple HTML assertion for the CSS hooks needed by the layout:

```js
import { readFileSync } from 'node:fs';

test('index memiliki hook kelas untuk layout dashboard dan state visual', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(html, /page-shell/);
  assert.match(html, /dashboard-grid/);
  assert.match(html, /panel-visual/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.js`
Expected: FAIL if `index.html` lacks the required hooks or the file path cannot be read correctly

- [ ] **Step 3: Write minimal implementation**

Create `styles.css`:

```css
:root {
  --bg: #06131f;
  --bg-soft: rgba(10, 28, 44, 0.78);
  --panel: rgba(7, 24, 38, 0.82);
  --line: rgba(130, 229, 255, 0.18);
  --text: #e8fbff;
  --muted: #99bcc8;
  --accent: #73f0d2;
  --accent-strong: #9df7ff;
  --warn: #ffb86b;
  --danger: #ff7a7a;
  --shadow: 0 20px 60px rgba(0, 0, 0, 0.35);
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-height: 100vh;
  font-family: "Segoe UI", sans-serif;
  color: var(--text);
  background:
    radial-gradient(circle at top, rgba(67, 177, 168, 0.28), transparent 32%),
    linear-gradient(180deg, #07101a 0%, #081c2c 46%, #050b12 100%);
}

.page-shell {
  width: min(1180px, calc(100% - 32px));
  margin: 0 auto;
  padding: 40px 0 56px;
}

.hero,
.panel {
  border: 1px solid var(--line);
  border-radius: 24px;
  background: var(--panel);
  box-shadow: var(--shadow);
  backdrop-filter: blur(12px);
}

.hero {
  padding: 32px;
  margin-bottom: 24px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 20px;
}

.panel {
  padding: 24px;
}

.panel-visual {
  grid-column: span 2;
}

.live-image {
  width: 100%;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: rgba(0, 0, 0, 0.24);
}

.status-badge {
  display: inline-flex;
  align-items: center;
  padding: 10px 14px;
  border-radius: 999px;
}

.status-live {
  background: rgba(115, 240, 210, 0.12);
  color: var(--accent);
}

.status-loading {
  background: rgba(157, 247, 255, 0.12);
  color: var(--accent-strong);
}

.status-error {
  background: rgba(255, 122, 122, 0.12);
  color: var(--danger);
}

@media (max-width: 860px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }

  .panel-visual {
    grid-column: auto;
  }

  .page-shell {
    width: min(100% - 20px, 100%);
    padding-top: 20px;
  }
}
```

If the test fails because class hooks do not match, adjust `index.html` to include the tested classes without changing its basic structure.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/app.test.js`
Expected: PASS, including the test that reads `index.html`

- [ ] **Step 5: Checkpoint**

Run:

```bash
Get-Content G:\SILENVERITAS\PROJECT\SR\styles.css
```

Expected: rules for `:root`, `.dashboard-grid`, `.panel-visual`, and `@media (max-width: 860px)` exist

If git is initialized later:

```bash
git add index.html styles.css tests/app.test.js
git commit -m "feat: add responsive observatory dashboard styling"
```

### Task 4: Connect the live feed, interface status, and error fallbacks

**Files:**
- Modify: `G:/SILENVERITAS/PROJECT/SR/tests/app.test.js`
- Modify: `G:/SILENVERITAS/PROJECT/SR/app.js`
- Modify: `G:/SILENVERITAS/PROJECT/SR/index.html`

- [ ] **Step 1: Write the failing test**

Add two tests:

```js
test('formatLastUpdated mengembalikan label waktu Indonesia yang ringkas', () => {
  const result = formatLastUpdated('2026-04-13T10:15:00.000Z');
  assert.match(result, /Pembaruan terakhir/i);
});

test('getVisualMessage menampilkan pesan error saat feed gagal', () => {
  const result = getVisualMessage({
    loading: false,
    error: 'timeout',
  });

  assert.match(result, /Gagal memuat/i);
});
```

Add these imports:

```js
import {
  buildLiveImageUrl,
  deriveFeedStatus,
  buildDailySummary,
  buildSourceMeta,
  formatLastUpdated,
  getVisualMessage,
} from '../app.js';
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.js`
Expected: FAIL because `formatLastUpdated` and `getVisualMessage` do not yet exist

- [ ] **Step 3: Write minimal implementation**

Add functions and DOM initialization to `app.js`:

```js
const FEED_CONFIG = {
  imageUrl: 'https://sosrff.tsu.ru/new/shm.jpg',
  sourceName: 'Tomsk Space Observing System',
  sourcePage: 'https://sosrff.tsu.ru/',
  cadenceMinutes: 3,
  refreshMs: 180000,
};

export function formatLastUpdated(isoString) {
  const date = new Date(isoString);
  return `Pembaruan terakhir ${date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function getVisualMessage({ loading, error }) {
  if (loading) {
    return 'Memuat feed live Schumann Resonance...';
  }

  if (error) {
    return 'Gagal memuat sumber live. Coba muat ulang beberapa saat lagi.';
  }

  return 'Feed live aktif.';
}

function renderStatus(dom, state) {
  const status = deriveFeedStatus(state);
  dom.feedStatus.textContent = status.label;
  dom.feedStatus.className = `status-badge status-${status.tone}`;
  dom.visualState.textContent = getVisualMessage(state);
  dom.lastUpdated.textContent = state.lastUpdated
    ? formatLastUpdated(new Date(state.lastUpdated).toISOString())
    : 'Belum ada pembaruan';
}

function refreshImage(dom, state) {
  state.loading = true;
  state.error = '';
  renderStatus(dom, state);
  dom.liveImage.src = buildLiveImageUrl(FEED_CONFIG.imageUrl);
}

function setupDom() {
  const dom = {
    feedStatus: document.querySelector('#feed-status'),
    lastUpdated: document.querySelector('#last-updated'),
    sourceLink: document.querySelector('#source-link'),
    sourceMeta: document.querySelector('#source-meta'),
    visualState: document.querySelector('#visual-state'),
    liveImage: document.querySelector('#live-image'),
    refreshButton: document.querySelector('#refresh-button'),
    summaryTitle: document.querySelector('#summary-title'),
    summaryBody: document.querySelector('#summary-body'),
  };

  const sourceMeta = buildSourceMeta({
    name: FEED_CONFIG.sourceName,
    cadenceMinutes: FEED_CONFIG.cadenceMinutes,
  });

  dom.sourceLink.href = FEED_CONFIG.sourcePage;
  dom.sourceMeta.textContent = `${sourceMeta.sourceLabel} · ${sourceMeta.cadenceLabel}`;

  return dom;
}

function mount() {
  const dom = setupDom();
  const state = { loading: false, error: '', lastUpdated: 0 };

  dom.liveImage.addEventListener('load', () => {
    state.loading = false;
    state.error = '';
    state.lastUpdated = Date.now();
    const summary = buildDailySummary({
      feedOk: true,
      ageMinutes: 0,
      kpLabel: 'Belum tersedia',
    });
    dom.summaryTitle.textContent = summary.title;
    dom.summaryBody.textContent = summary.body;
    renderStatus(dom, state);
  });

  dom.liveImage.addEventListener('error', () => {
    state.loading = false;
    state.error = 'image-error';
    const summary = buildDailySummary({
      feedOk: false,
      ageMinutes: 0,
      kpLabel: 'Belum tersedia',
    });
    dom.summaryTitle.textContent = summary.title;
    dom.summaryBody.textContent = summary.body;
    renderStatus(dom, state);
  });

  dom.refreshButton.addEventListener('click', () => refreshImage(dom, state));
  refreshImage(dom, state);
  window.setInterval(() => refreshImage(dom, state), FEED_CONFIG.refreshMs);
}

if (typeof window !== 'undefined') {
  window.addEventListener('DOMContentLoaded', mount);
}
```

In `index.html`, retain `#source-link`, `#source-meta`, `#visual-state`, `#refresh-button`, `#summary-title`, and `#summary-body`.

- [ ] **Step 4: Run test to verify it passes**

Run: `node --test tests/app.test.js`
Expected: all utility and formatter tests PASS

- [ ] **Step 5: Checkpoint**

Run:

```bash
Get-Content G:\SILENVERITAS\PROJECT\SR\app.js
```

Expected: `FEED_CONFIG`, `refreshImage`, `mount`, `formatLastUpdated`, and `getVisualMessage` exist

If git is initialized later:

```bash
git add app.js index.html tests/app.test.js
git commit -m "feat: wire live spectrogram refresh and status handling"
```

### Task 5: Add lightweight supporting data and final verification

**Files:**
- Modify: `G:/SILENVERITAS/PROJECT/SR/tests/app.test.js`
- Modify: `G:/SILENVERITAS/PROJECT/SR/app.js`
- Modify: `G:/SILENVERITAS/PROJECT/SR/index.html`
- Modify: `G:/SILENVERITAS/PROJECT/SR/styles.css`

- [ ] **Step 1: Write the failing test**

Add a test for supporting-data fallbacks:

```js
test('buildSupportCardModel mengembalikan fallback saat data Kp tidak tersedia', () => {
  const result = buildSupportCardModel(null);
  assert.deepEqual(result, {
    title: 'Kp-index',
    value: 'Tidak tersedia',
    tone: 'muted',
    note: 'Browser tidak bisa menjangkau sumber data pendukung saat ini.',
  });
});
```

Add these imports:

```js
import {
  buildLiveImageUrl,
  deriveFeedStatus,
  buildDailySummary,
  buildSourceMeta,
  formatLastUpdated,
  getVisualMessage,
  buildSupportCardModel,
} from '../app.js';
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/app.test.js`
Expected: FAIL because `buildSupportCardModel` is not yet exported

- [ ] **Step 3: Write minimal implementation**

Add the function and a small interface component:

```js
export function buildSupportCardModel(kpValue) {
  if (kpValue == null) {
    return {
      title: 'Kp-index',
      value: 'Tidak tersedia',
      tone: 'muted',
      note: 'Browser tidak bisa menjangkau sumber data pendukung saat ini.',
    };
  }

  return {
    title: 'Kp-index',
    value: String(kpValue),
    tone: 'live',
    note: 'Data pendukung berhasil dimuat dari sumber publik.',
  };
}
```

Add a panel to `index.html`:

```html
<article class="panel">
  <p class="panel-label">Data Pendukung</p>
  <h2 id="support-title">Kp-index</h2>
  <p id="support-value">Tidak tersedia</p>
  <p id="support-note">Browser belum memuat data pendukung.</p>
</article>
```

Add a simple renderer to `app.js`:

```js
function renderSupport(dom, kpValue = null) {
  const card = buildSupportCardModel(kpValue);
  dom.supportTitle.textContent = card.title;
  dom.supportValue.textContent = card.value;
  dom.supportNote.textContent = card.note;
}
```

Extend `setupDom()`:

```js
supportTitle: document.querySelector('#support-title'),
supportValue: document.querySelector('#support-value'),
supportNote: document.querySelector('#support-note'),
```

Call `renderSupport(dom, null);` when `mount()` runs.

Add compact styles to `styles.css`:

```css
#support-value {
  margin: 8px 0;
  font-size: 2rem;
  font-weight: 700;
}

#support-note {
  color: var(--muted);
}
```

- [ ] **Step 4: Run verification**

Run these commands:

```bash
node --test tests/app.test.js
```

Expected: all tests PASS

```bash
Get-Content G:\SILENVERITAS\PROJECT\SR\index.html
```

Expected: the `Data Pendukung` (supporting data) panel exists

Manual browser verification:

1. Open `G:/SILENVERITAS/PROJECT/SR/index.html` in a browser.
2. Confirm that `Muat Ulang` (refresh) resets the status to `Memuat` (loading).
3. Confirm that status becomes `Live` when the image loads or `Sumber Bermasalah` (source issue) when it fails.
4. Temporarily change the connection or feed URL to trigger an error and inspect the fallback.
5. Check the layout at mobile and desktop widths.

- [ ] **Step 5: Checkpoint**

Run:

```bash
Get-ChildItem G:\SILENVERITAS\PROJECT\SR
```

Expected: `index.html`, `styles.css`, `app.js`, `package.json`, and the `tests` directory exist

If git is initialized later:

```bash
git add app.js index.html styles.css package.json tests/app.test.js
git commit -m "feat: finish live schumann resonance indonesia dashboard"
```

## Self-Review

### Spec coverage

- Live spectrogram and automatic refresh: Task 4
- Indonesian interface and mixed scientific/accessible tone: Tasks 2, 4, and 5
- Supporting data with fallbacks: Task 5
- Responsive observatory styling: Task 3
- Educational content and reference harmonics: Task 2
- Error handling and accurate status: Tasks 4 and 5

Every core requirement in the specification is mapped to a task.

### Placeholder scan

This plan uses no `TBD`, `TODO`, or vague instructions such as “add error handling” without a concrete example. Every task includes explicit file paths, code samples, and verification commands.

### Type consistency

Function names are consistent across the tasks:

- `buildLiveImageUrl`
- `deriveFeedStatus`
- `buildDailySummary`
- `buildSourceMeta`
- `formatLastUpdated`
- `getVisualMessage`
- `buildSupportCardModel`

Every DOM selector introduced in a later task is defined in its corresponding implementation step.
