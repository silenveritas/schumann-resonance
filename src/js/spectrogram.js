import { FEED_CONFIG } from './config.js';
import { buildAnalysisImageCandidate } from './feed.js';
import {
  buildAnalysisFromVisualAverage,
  interpretSpectrogramMetrics,
} from './analysis.js';
import {
  renderAnalysis,
  renderCosmicUpdate,
  renderFallbackDashboard,
  renderLiveMetrics,
  renderSymptoms,
  renderVisualAverages,
} from './ui.js';

function computeSpectrogramMetrics(imageData, width, height) {
  const cropLeft = Math.max(0, Math.floor(width * 0.06));
  const cropRight = Math.min(width, Math.ceil(width * 0.84));
  const cropTop = Math.max(0, Math.floor(height * 0.08));
  const cropBottom = Math.min(height, Math.ceil(height * 0.9));
  const sampleWidth = Math.max(1, cropRight - cropLeft);
  const sampleHeight = Math.max(1, cropBottom - cropTop);
  const rowTotals = new Array(sampleHeight).fill(0);
  const colTotals = new Array(sampleWidth).fill(0);
  let brightnessTotal = 0;
  let darkPixels = 0;
  let brightPixels = 0;
  const brightColumnPixels = new Array(sampleWidth).fill(0);
  const activeColumnPixels = new Array(sampleWidth).fill(0);

  for (let y = cropTop; y < cropBottom; y += 1) {
    for (let x = cropLeft; x < cropRight; x += 1) {
      const index = (y * width + x) * 4;
      const sampleY = y - cropTop;
      const sampleX = x - cropLeft;
      const r = imageData[index];
      const g = imageData[index + 1];
      const b = imageData[index + 2];
      const brightness = (r + g + b) / (255 * 3);
      brightnessTotal += brightness;
      rowTotals[sampleY] += brightness;
      colTotals[sampleX] += brightness;
      if (brightness < 0.08) {
        darkPixels += 1;
      } else if (brightness > 0.82) {
        brightPixels += 1;
        brightColumnPixels[sampleX] += 1;
      }

      if (brightness > 0.26) {
        activeColumnPixels[sampleX] += 1;
      }
    }
  }

  const pixelCount = sampleWidth * sampleHeight;
  const averageBrightness = brightnessTotal / pixelCount;
  const normalizedRows = rowTotals.map((value) => value / sampleWidth);
  const normalizedCols = colTotals.map((value) => value / sampleHeight);
  const horizontalBandStrength =
    normalizedRows.filter((value) => value > averageBrightness + 0.14).length /
    normalizedRows.length;
  const verticalBurstDensity =
    normalizedCols.filter((value) => value > averageBrightness + 0.16).length /
    normalizedCols.length;
  const darkAreaRatio = darkPixels / pixelCount;
  const brightAreaRatio = brightPixels / pixelCount;
  const whiteOutColumnRatio =
    brightColumnPixels.filter((count, index) => {
      const brightShare = count / sampleHeight;
      const activeShare = activeColumnPixels[index] / sampleHeight;
      return brightShare > 0.2 && activeShare > 0.55;
    }).length / brightColumnPixels.length;

  return {
    averageBrightness,
    horizontalBandStrength,
    verticalBurstDensity,
    darkAreaRatio,
    brightAreaRatio,
    whiteOutColumnRatio,
  };
}

function analyzeImageElement(image) {
  const canvas = document.createElement('canvas');
  const width = Math.max(1, Math.floor(image.naturalWidth * 0.9));
  const height = Math.max(1, image.naturalHeight);
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height, 0, 0, width, height);
  const imageData = context.getImageData(0, 0, width, height).data;
  return computeSpectrogramMetrics(imageData, width, height);
}

export function buildFallbackAnalysis(state, noaaState) {
  const kpLabel = noaaState.kp?.levelLabel || 'belum tersedia';

  if (state.error) {
    return {
      level: 'Sumber bermasalah',
      summary:
        'Gambar spectrogram belum bisa dianalisis langsung, jadi ringkasan ini memakai status feed dan data NOAA yang tersedia.',
      details: [
        'Status feed saat ini bermasalah dan pembacaan visual detail belum tersedia.',
        `Konteks geomagnetik terbaru dari NOAA: ${kpLabel}.`,
      ],
    };
  }

  return {
    level: 'Rata-rata 24 jam terbatas',
    summary:
      'Gambar berhasil tampil, tetapi pembacaan piksel langsung tidak tersedia pada browser ini sehingga analisis 24 jam memakai fallback rule-based.',
    details: [
      `Konteks NOAA terbaru menunjukkan kondisi ${kpLabel}.`,
      'Gunakan panel ini untuk membaca kecenderungan umum 24 jam terakhir, bukan pengukuran numerik presisi.',
    ],
  };
}

export function renderPixelAnalysis(dom, state, noaaState, metrics) {
  const baseAnalysis = interpretSpectrogramMetrics(metrics);
  const visualAverage = renderVisualAverages(dom, metrics);
  const analysis = buildAnalysisFromVisualAverage(baseAnalysis, visualAverage);
  renderAnalysis(dom, analysis);
  const liveMeta = renderLiveMetrics(dom, state, noaaState, analysis, metrics);
  renderSymptoms(dom, state, analysis, visualAverage, liveMeta.energyScore);
  renderCosmicUpdate(dom, {
    analysis,
    energyScore: liveMeta.energyScore,
    kpLabel: noaaState.kp?.levelLabel || 'Belum tersedia',
    moon: liveMeta.moon,
  });
  state.lastMetrics = metrics;
  state.analysisMode = 'pixel';
}

export async function analyzeLoadedImage(dom, state, noaaState) {
  const analysisCandidate = buildAnalysisImageCandidate({
    imageUrl: FEED_CONFIG.imageUrl,
    analysisUrl: FEED_CONFIG.analysisUrl,
  });

  const analysisImage = new Image();
  analysisImage.crossOrigin = 'anonymous';

  const metrics = await new Promise((resolve, reject) => {
    analysisImage.addEventListener(
      'load',
      () => {
        try {
          resolve(analyzeImageElement(analysisImage));
        } catch (error) {
          reject(error);
        }
      },
      { once: true },
    );
    analysisImage.addEventListener('error', () => reject(new Error('analysis-image-error')), {
      once: true,
    });
    analysisImage.src = analysisCandidate.url;
  });

  renderPixelAnalysis(dom, state, noaaState, metrics);
}

export function rerenderDashboard(dom, state) {
  if (state.analysisMode === 'pixel' && state.lastMetrics) {
    renderPixelAnalysis(dom, state, state.noaa, state.lastMetrics);
    return;
  }

  const analysis = buildFallbackAnalysis(state, state.noaa);
  renderFallbackDashboard(dom, state, analysis, {
    averageBrightness: state.error ? 0.18 : 0.28,
    horizontalBandStrength: state.error ? 0.22 : 0.32,
    brightAreaRatio: state.error ? 0.04 : 0.09,
    whiteOutColumnRatio: state.error ? 0.03 : 0.05,
  });
}
