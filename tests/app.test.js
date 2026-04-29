import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  buildLiveImageUrl,
  buildFeedImageCandidates,
  buildAnalysisImageCandidate,
  deriveFeedStatus,
  buildDailySummary,
  buildCurrentSummary,
  buildCosmicUpdateModel,
  buildSourceMeta,
  formatLastUpdated,
  formatIndonesianDateTimeParts,
  formatIndonesiaDateKey,
  getVisualMessage,
  buildSupportCardModel,
  normalizeKpSeries,
  normalizeSolarWindSample,
  normalizeXraySeries,
  interpretSpectrogramMetrics,
  buildEnergyReflection,
  buildHarmonicInsights,
  buildMoonData,
  buildMoonApiCandidates,
  buildEnergyTodaySummary,
  buildAnalysisFromVisualAverage,
  buildSymptomPrediction,
  buildVisualAverageModel,
  isWhiteOutActive,
  normalizeMoonDailyResponse,
  normalizeMoonPhaseResponse,
  calculateEnergyScore,
} from '../app.js';

test('buildLiveImageUrl menambahkan cache buster timestamp ke URL feed', () => {
  const result = buildLiveImageUrl('https://example.com/live.png', 1710000000000);

  assert.equal(result, 'https://example.com/live.png?ts=1710000000000');
});

test('buildLiveImageUrl bisa mempertahankan URL asli saat cache buster dimatikan', () => {
  const result = buildLiveImageUrl(
    'https://sosrff.tsu.ru/new/shm.jpg',
    1710000000000,
    { cacheBust: false },
  );

  assert.equal(result, 'https://sosrff.tsu.ru/new/shm.jpg');
});

test('buildFeedImageCandidates menyiapkan URL utama dan fallback proxy', () => {
  const result = buildFeedImageCandidates({
    imageUrl: 'https://sosrff.tsu.ru/new/shm.jpg',
    cacheBust: false,
    proxyUrl:
      'https://images.weserv.nl/?url=https%3A%2F%2Fsosrff.tsu.ru%2Fnew%2Fshm.jpg',
  });

  assert.deepEqual(result, [
    {
      url: 'https://sosrff.tsu.ru/new/shm.jpg',
      label: 'langsung',
    },
    {
      url: 'https://images.weserv.nl/?url=https%3A%2F%2Fsosrff.tsu.ru%2Fnew%2Fshm.jpg',
      label: 'proxy',
    },
  ]);
});

test('buildFeedImageCandidates hanya memakai URL langsung saat proxy dimatikan', () => {
  const result = buildFeedImageCandidates({
    imageUrl: 'https://sos70.ru/provider.php?file=shm.jpg',
    cacheBust: false,
    proxyUrl: '',
  });

  assert.deepEqual(result, [
    {
      url: 'https://sos70.ru/provider.php?file=shm.jpg',
      label: 'langsung',
    },
  ]);
});

test('buildAnalysisImageCandidate bisa memakai URL analisis terpisah dari feed utama', () => {
  const result = buildAnalysisImageCandidate({
    imageUrl: 'https://sos70.ru/provider.php?file=shm.jpg',
    analysisUrl:
      'https://images.weserv.nl/?url=https%3A%2F%2Fsos70.ru%2Fprovider.php%3Ffile%3Dshm.jpg',
    timestamp: 1710000000000,
  });

  assert.equal(
    result.url,
    'https://images.weserv.nl/?url=https%3A%2F%2Fsos70.ru%2Fprovider.php%3Ffile%3Dshm.jpg&ts=1710000000000',
  );
  assert.equal(result.label, 'proxy-analisis');
});

test('deriveFeedStatus mengembalikan live jika gambar berhasil dimuat', () => {
  const result = deriveFeedStatus({
    loading: false,
    error: '',
    lastUpdated: 1710000000000,
  });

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

test('buildSupportCardModel mengembalikan fallback saat data Kp tidak tersedia', () => {
  const result = buildSupportCardModel(null);

  assert.deepEqual(result, {
    title: 'Kp-index',
    value: 'Tidak tersedia',
    tone: 'muted',
    note: 'Browser tidak bisa menjangkau sumber data pendukung saat ini.',
  });
});

test('index memiliki hook kelas untuk layout dashboard dan state visual', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /page-shell/);
  assert.match(html, /dashboard-grid/);
  assert.match(html, /panel-visual/);
  assert.match(html, /live-metrics-grid/);
});

test('index memuat metadata dasar untuk deploy static site', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /theme-color/);
  assert.match(html, /site\.webmanifest/);
  assert.match(html, /og:title/);
  assert.match(html, /Monitor Elektromagnetik Bumi by silenveritas/);
  assert.match(html, /assets\/icons\/favicon\.svg/);
});

test('index memuat entrypoint modul dari folder src', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /src="\.\/src\/js\/app\.js\?v=/);
});

test('hero menempatkan pembaruan terakhir sebelum badge live', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(
    html,
    /<div class="hero-status">\s*<span id="last-updated"[\s\S]*?<span id="feed-status"/,
  );
});

test('styles menyertakan breakpoint mobile untuk layout dashboard', () => {
  const css = readFileSync(new URL('../src/styles/main.css', import.meta.url), 'utf8');

  assert.match(css, /@media \(max-width: 640px\)/);
  assert.match(css, /metric-tooltip/);
  assert.match(css, /live-metrics-grid,\s*\.visual-average-grid/);
  assert.match(css, /\.hero-meta/);
  assert.match(css, /justify-items:\s*end/);
  assert.match(css, /\.hero-actions button,\s*\n?\s*\.hero-actions a/);
  assert.match(css, /\.energy-scale::after/);
  assert.match(css, /@keyframes gaugePulse/);
  assert.match(css, /\.metric-live-card\.is-updating/);
  assert.match(css, /\.visual-shell::after/);
  assert.match(css, /\.whiteout-alert\[hidden\]/);
});

test('package menyediakan script preview untuk cek deploy lokal', () => {
  const pkg = JSON.parse(
    readFileSync(new URL('../package.json', import.meta.url), 'utf8'),
  );

  assert.equal(pkg.scripts.test, 'node --test tests/app.test.js');
  assert.equal(pkg.scripts.preview, 'node server.js');
});

test('struktur modular menyimpan katalog gejala di folder data', () => {
  const runtime = readFileSync(new URL('../src/js/app.js', import.meta.url), 'utf8');
  const data = readFileSync(new URL('../data/symptoms.json', import.meta.url), 'utf8');
  const rootExports = readFileSync(new URL('../app.js', import.meta.url), 'utf8');

  assert.match(runtime, /mount/);
  assert.match(data, /Sakit kepala/);
  assert.match(rootExports, /export \* from '\.\/src\/js\/analysis\.js';/);
});

test('struktur tahap 2 memecah runtime dan aset ke folder yang jelas', () => {
  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const manifest = readFileSync(new URL('../site.webmanifest', import.meta.url), 'utf8');
  const mount = readFileSync(new URL('../src/js/mount.js', import.meta.url), 'utf8');
  const render = readFileSync(new URL('../src/js/ui.js', import.meta.url), 'utf8');
  const loaders = readFileSync(new URL('../src/js/loaders.js', import.meta.url), 'utf8');
  const dom = readFileSync(new URL('../src/js/dom.js', import.meta.url), 'utf8');
  const spectrogram = readFileSync(new URL('../src/js/spectrogram.js', import.meta.url), 'utf8');

  assert.match(indexHtml, /src\/styles\/main\.css/);
  assert.match(manifest, /assets\/icons\/favicon\.svg/);
  assert.match(mount, /function refreshImage|export function mount/);
  assert.match(render, /export function renderStatus/);
  assert.match(loaders, /export async function loadNoaaData/);
  assert.match(dom, /export function setupDom/);
  assert.match(spectrogram, /export function rerenderDashboard/);
});

test('renderer gauge memakai caption energi sebagai satu kalimat utuh', () => {
  const render = readFileSync(new URL('../src/js/ui.js', import.meta.url), 'utf8');

  assert.match(render, /dom\.energyTodaySummary\.textContent = buildEnergyTodaySummary/);
  assert.doesNotMatch(render, /Energi hari ini <strong>/);
  assert.doesNotMatch(render, /\.replace\(`Energi hari ini/);
});

test('normalizeKpSeries mengambil nilai Kp terbaru dan labelnya', () => {
  const result = normalizeKpSeries([
    ['time_tag', 'kp'],
    ['2026-04-13 00:00:00.000', '3'],
    ['2026-04-13 03:00:00.000', '5'],
  ]);

  assert.equal(result.latestValue, 5);
  assert.equal(result.levelLabel, 'Badai minor');
  assert.equal(result.points.length, 2);
});

test('normalizeKpSeries juga mendukung format objek NOAA yang sekarang aktif', () => {
  const result = normalizeKpSeries([
    { time_tag: '2026-04-12T18:00:00', Kp: 1.67 },
    { time_tag: '2026-04-12T21:00:00', Kp: 2.33 },
  ]);

  assert.equal(result.latestValue, 2.33);
  assert.equal(result.levelLabel, 'Sedikit aktif');
  assert.equal(result.points.length, 2);
});

test('normalizeSolarWindSample mengambil kecepatan dan kepadatan terbaru', () => {
  const result = normalizeSolarWindSample([
    ['time_tag', 'density', 'speed'],
    ['2026-04-13 03:00:00.000', '8.5', '462.2'],
  ]);

  assert.equal(result.speed, 462.2);
  assert.equal(result.density, 8.5);
  assert.equal(result.speedLabel, 'Cepat');
});

test('normalizeXraySeries mengembalikan flux terbaru dan kelas flare', () => {
  const result = normalizeXraySeries([
    { time_tag: '2026-04-13T10:00:00Z', flux: 3.2e-6 },
    { time_tag: '2026-04-13T10:01:00Z', flux: 1.4e-5 },
  ]);

  assert.equal(result.latestFlux, 1.4e-5);
  assert.equal(result.flareClass, 'M');
  assert.equal(result.points.length, 2);
});

test('interpretSpectrogramMetrics menandai lonjakan kuat saat burst dan brightness tinggi', () => {
  const result = interpretSpectrogramMetrics({
    averageBrightness: 0.78,
    horizontalBandStrength: 0.71,
    verticalBurstDensity: 0.69,
    darkAreaRatio: 0.12,
    brightAreaRatio: 0.28,
    whiteOutColumnRatio: 0.24,
  });

  assert.equal(result.level, 'Lonjakan kuat');
  assert.match(result.summary, /lonjakan/i);
  assert.equal(result.details.some((detail) => /burst/i.test(detail)), true);
});

test('interpretSpectrogramMetrics menandai white-out luas sebagai lonjakan kuat meski burst rendah', () => {
  const result = interpretSpectrogramMetrics({
    averageBrightness: 0.43,
    horizontalBandStrength: 0.57,
    verticalBurstDensity: 0.18,
    darkAreaRatio: 0.31,
    brightAreaRatio: 0.34,
    whiteOutColumnRatio: 0.22,
  });

  assert.equal(result.level, 'Lonjakan kuat');
  assert.match(result.summary, /terang luas|white-out|lonjakan/i);
});

test('buildEnergyReflection menjaga bahasa tetap hati-hati dan netral', () => {
  const result = buildEnergyReflection({
    level: 'Lonjakan kuat',
    summary: 'Aktivitas meningkat',
  });

  assert.match(result, /mandi garam|grounding|hidrasi/i);
  assert.match(result, /yang bisa dilakukan/i);
  assert.doesNotMatch(result, /non-medis|diagnosis/i);
});

test('formatIndonesianDateTimeParts menghasilkan tanggal dan jam Indonesia', () => {
  const result = formatIndonesianDateTimeParts('2026-04-13T09:41:59+07:00');

  assert.match(result.dateLabel, /Senin|Selasa|Rabu|Kamis|Jumat|Sabtu|Minggu/i);
  assert.match(result.timeLabel, /\d{2}\.\d{2}\.\d{2}/);
});

test('formatIndonesiaDateKey menghasilkan tanggal hari Indonesia untuk API moon', () => {
  const result = formatIndonesiaDateKey('2026-04-13T09:41:59+07:00');

  assert.equal(result, '2026-04-13');
});

test('buildCurrentSummary membedakan ringkasan saat ini dari analisis 24 jam', () => {
  const result = buildCurrentSummary({
    analysisLevel: 'Aktif sedang',
    kpLabel: 'Sedikit aktif',
    feedStatus: 'Live',
    sourceMode: 'proxy',
  });

  assert.match(result.title, /Saat ini/i);
  assert.match(result.body, /proxy|langsung/i);
  assert.match(result.body, /Sedikit aktif/i);
});

test('buildHarmonicInsights memberi status informatif untuk tiap harmonik', () => {
  const result = buildHarmonicInsights({
    horizontalBandStrength: 0.66,
    averageBrightness: 0.58,
  });

  assert.equal(result.length, 5);
  assert.equal(result[0].label, 'Fundamental');
  assert.match(result[0].status, /kuat|jelas/i);
});

test('buildVisualAverageModel membentuk indikator rata-rata 24 jam dari metrik gambar', () => {
  const result = buildVisualAverageModel({
    averageBrightness: 0.44,
    horizontalBandStrength: 0.61,
    brightAreaRatio: 0.31,
    whiteOutColumnRatio: 0.19,
  });

  assert.match(result.activityValue, /\d+\/100/);
  assert.equal(result.whiteOutValue, 'Ya');
  assert.equal(result.harmonicValue, 'Kuat');
});

test('isWhiteOutActive memakai threshold yang sama untuk badge dan kartu 24 jam', () => {
  assert.equal(
    isWhiteOutActive({
      brightAreaRatio: 0.27,
      whiteOutColumnRatio: 0.02,
    }),
    true,
  );

  assert.equal(
    isWhiteOutActive({
      brightAreaRatio: 0.01,
      whiteOutColumnRatio: 0.02,
    }),
    false,
  );
});

test('buildSymptomPrediction memilih gejala dari rule visual dan energi', () => {
  const result = buildSymptomPrediction({
    catalog: {
      physical: ['Sakit kepala', 'Kelelahan', 'Pusing', 'Jantung berdebar'],
      sensory: ['Gangguan visual', 'Sensitif terhadap cahaya', 'Mata tegang'],
      mental_emotional: ['Gelisah dari dalam', 'Masalah tidur', 'Mudah tersinggung', 'Mimpi intens'],
      positive_states: ['Berenergi', 'Kreatif', 'Jernih'],
    },
    analysisLevel: 'Lonjakan kuat',
    visualAverage: {
      whiteOutValue: 'Ya',
      harmonicValue: 'Lemah',
    },
    energyScore: { score: 78, label: 'Intense' },
    kpValue: 4,
  });

  assert.equal(result.physical.includes('Sakit kepala'), true);
  assert.equal(result.sensory.includes('Gangguan visual'), true);
  assert.equal(result.mental_emotional.includes('Gelisah dari dalam'), true);
  assert.equal(result.positive_states.includes('Berenergi'), true);
});

test('buildAnalysisFromVisualAverage menyuntikkan angka visual ke narasi analisis', () => {
  const result = buildAnalysisFromVisualAverage(
    {
      level: 'Lonjakan kuat',
      summary: 'Base summary',
      details: ['Detail asli.'],
    },
    {
      activityValue: '78/100',
      activityNote: 'Tinggi',
      brightValue: '34%',
      whiteOutValue: 'Ya',
      whiteOutNote: '22% kolom dominan',
      harmonicValue: 'Kuat',
      harmonicNote: '61% pita utama',
    },
  );

  assert.match(result.summary, /78\/100/);
  assert.match(result.summary, /34%/);
  assert.equal(result.details.some((detail) => /White-out 24 jam/i.test(detail)), true);
});

test('buildMoonData menghasilkan fase dan iluminasi bulan yang bisa ditampilkan', () => {
  const result = buildMoonData('2026-04-13T09:41:59+07:00');

  assert.equal(typeof result.illuminationPercent, 'number');
  assert.equal(typeof result.phaseLabel, 'string');
});

test('buildMoonApiCandidates menyiapkan URL langsung dan proxy untuk FarmSense', () => {
  const result = buildMoonApiCandidates('2026-04-13T09:41:59+07:00');

  assert.equal(result.length, 1);
  assert.match(result[0].url, /\/api\/moon\?date=2026-04-13/);
  assert.match(result[0].sourceLabel, /USNO/i);
});

test('normalizeMoonPhaseResponse mengambil fase dan iluminasi dari FarmSense', () => {
  const result = normalizeMoonPhaseResponse([
    {
      Phase: 'Waning Gibbous',
      Illumination: '81.4',
      Age: '17.1',
    },
  ]);

  assert.equal(result.phaseLabel, 'Waning Gibbous');
  assert.equal(result.illuminationPercent, 81);
  assert.equal(result.sourceLabel, 'FarmSense Moon API');
});

test('normalizeMoonDailyResponse mengambil fase dan iluminasi dari moon API harian', () => {
  const result = normalizeMoonDailyResponse({
    properties: {
      data: {
        curphase: 'Waning Crescent',
        fracillum: '21',
      },
    },
  });

  assert.equal(result.phaseLabel, 'Waning Crescent');
  assert.equal(result.illuminationPercent, 21);
  assert.equal(result.sourceLabel, 'USNO Moon API');
});

test('calculateEnergyScore menggabungkan analisis visual dan NOAA menjadi skor', () => {
  const result = calculateEnergyScore({
    analysisLevel: 'Aktif sedang',
    kpValue: 4,
    flareClass: 'B',
    averageBrightness: 0.58,
  });

  assert.equal(typeof result.score, 'number');
  assert.equal(Number.isInteger(result.score), true);
  assert.match(result.label, /stabil|aktif|intense/i);
});

test('calculateEnergyScore memakai label Meningkat untuk skor 35 sampai 49', () => {
  const result = calculateEnergyScore({
    analysisLevel: 'Tenang',
    kpValue: 2,
    flareClass: 'A',
    averageBrightness: 0.1,
  });

  assert.equal(result.score, 36);
  assert.equal(result.label, 'Meningkat');
});

test('buildEnergyTodaySummary menghasilkan caption deskriptif untuk level Meningkat', () => {
  const result = buildEnergyTodaySummary({
    energyScore: { score: 40, label: 'Meningkat' },
    analysisLevel: 'Tenang',
  });

  assert.equal(result, 'Energi hari ini mulai meningkat, tetapi masih stabil.');
});

test('buildEnergyTodaySummary menghasilkan caption deskriptif untuk level Stabil', () => {
  const result = buildEnergyTodaySummary({
    energyScore: { score: 22, label: 'Stabil' },
    analysisLevel: 'Tenang',
  });

  assert.equal(result, 'Energi hari ini cenderung tenang dan ritmenya tetap stabil.');
});

test('buildEnergyTodaySummary menghasilkan caption deskriptif untuk level Aktif', () => {
  const result = buildEnergyTodaySummary({
    energyScore: { score: 62, label: 'Aktif' },
    analysisLevel: 'Aktif sedang',
  });

  assert.equal(result, 'Energi hari ini terasa aktif dan mulai lebih bergerak.');
});

test('buildEnergyTodaySummary menghasilkan caption deskriptif untuk level Intense', () => {
  const result = buildEnergyTodaySummary({
    energyScore: { score: 82, label: 'Intense' },
    analysisLevel: 'Lonjakan kuat',
  });

  assert.equal(result, 'Energi hari ini intens dan sedang berada di fase puncak.');
});

test('buildCosmicUpdateModel menghasilkan panel update yang ringkas dan kaya', () => {
  const result = buildCosmicUpdateModel({
    analysis: {
      level: 'Lonjakan kuat',
      summary: 'Aktivitas meningkat',
      details: ['Burst vertikal cukup sering muncul.'],
    },
    energyScore: { score: 62, label: 'Aktif' },
    kpLabel: 'Sedikit aktif',
    moon: { phaseLabel: 'Waxing Gibbous', illuminationPercent: 74 },
  });

  assert.match(result.title, /Cosmic Update/i);
  assert.equal(result.bullets.length >= 3, true);
  assert.match(result.reflection, /Artinya|keputusan penting|istirahat|grounding/i);
  assert.match(result.bullets.join(' '), /Tema hari ini|Kp|fase bulan|skor/i);
});

test('index memuat panel NOAA dan panel interpretasi grafik', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

  assert.match(html, /analysis-title/);
  assert.match(html, /analysis-summary/);
  assert.match(html, /noaa-kp-value/);
  assert.match(html, /noaa-xray-value/);
  assert.match(html, /noaa-kp-bar/);
  assert.match(html, /noaa-updated/);
  assert.match(html, /hero-date/);
  assert.match(html, /hero-clock/);
  assert.match(html, /cosmic-update-title/);
  assert.match(html, /energy-score-value/);
  assert.match(html, /energy-score-tooltip/);
  assert.match(html, /metric-help-button/);
  assert.match(html, /energy-today-summary/);
  assert.match(html, /energy-scale-left/);
  assert.match(html, /energy-scale-right/);
  assert.match(html, /energy-orbit-left/);
  assert.match(html, /avg-activity-value/);
  assert.match(html, /whiteout-alert/);
  assert.match(html, /avg-whiteout-card/);
  assert.match(html, /avg-whiteout-value/);
  assert.match(html, /symptoms-physical/);
  assert.match(html, /symptoms-positive/);
  assert.match(html, /panel-note-reading/);
  assert.match(html, /source-origin-chip/);
  assert.match(html, /source-cadence-chip/);
  assert.match(html, /source-mode-chip/);
  assert.match(html, /hero-kp-value/);
  assert.match(html, /hero-moon-value/);
});
