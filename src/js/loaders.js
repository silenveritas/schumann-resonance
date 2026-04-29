import { NOAA_CONFIG } from './config.js';
import { normalizeKpSeries, normalizeSolarWindSample, normalizeXraySeries } from './noaa.js';
import { buildMoonApiCandidates, buildMoonData, normalizeMoonDailyResponse } from './moon.js';
import { renderNoaa } from './ui.js';

export async function loadJson(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return response.json();
}

export async function loadNoaaData(dom, state) {
  const [kpResult, windResult, xrayResult] = await Promise.allSettled([
    loadJson(NOAA_CONFIG.kpUrl),
    loadJson(NOAA_CONFIG.windUrl),
    loadJson(NOAA_CONFIG.xrayUrl),
  ]);

  if (kpResult.status === 'fulfilled') {
    state.noaa.kp = normalizeKpSeries(kpResult.value);
  }
  if (windResult.status === 'fulfilled') {
    state.noaa.wind = normalizeSolarWindSample(windResult.value);
  }
  if (xrayResult.status === 'fulfilled') {
    state.noaa.xray = normalizeXraySeries(xrayResult.value);
  }

  renderNoaa(dom, state.noaa);
}

export async function loadMoonData(state, input = Date.now()) {
  const candidates = buildMoonApiCandidates(input);

  for (const candidate of candidates) {
    try {
      const rows = await loadJson(candidate.url);
      const normalized = normalizeMoonDailyResponse(rows);

      if (!normalized) {
        continue;
      }

      state.moon = {
        ...normalized,
        sourceLabel: candidate.sourceLabel,
      };
      return state.moon;
    } catch {
      continue;
    }
  }

  state.moon = buildMoonData(input);
  return state.moon;
}

export async function loadSymptomsData(state) {
  const data = await loadJson('./data/symptoms.json');
  state.symptomCatalog = data;
  return data;
}
