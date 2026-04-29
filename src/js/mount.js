import { FEED_CONFIG } from './config.js';
import { setupDom } from './dom.js';
import { buildSourceMeta, buildFeedImageCandidates } from './feed.js';
import { buildMoonData } from './moon.js';
import { loadMoonData, loadNoaaData, loadSymptomsData } from './loaders.js';
import { analyzeLoadedImage, rerenderDashboard } from './spectrogram.js';
import { renderHeroClock, renderNoaa, renderStatus } from './ui.js';

function refreshImage(dom, state) {
  state.loading = true;
  state.error = '';
  state.lastMetrics = null;
  state.analysisMode = 'fallback';
  state.feedCandidates = buildFeedImageCandidates(FEED_CONFIG);
  state.feedIndex = 0;
  const sourceMeta = buildSourceMeta({
    name: FEED_CONFIG.sourceName,
    cadenceMinutes: FEED_CONFIG.cadenceMinutes,
  });
  dom.sourceOriginChip.textContent = sourceMeta.sourceLabel;
  dom.sourceCadenceChip.textContent = sourceMeta.cadenceLabel;
  dom.sourceModeChip.textContent = `Mode ${state.feedCandidates[state.feedIndex].label}`;
  renderStatus(dom, state);
  dom.liveImage.src = state.feedCandidates[state.feedIndex].url;
}

export function mount() {
  const dom = setupDom();
  const sourceMeta = buildSourceMeta({
    name: FEED_CONFIG.sourceName,
    cadenceMinutes: FEED_CONFIG.cadenceMinutes,
  });
  const state = {
    loading: false,
    error: '',
    lastUpdated: 0,
    feedCandidates: [],
    feedIndex: 0,
    noaa: {},
    moon: buildMoonData(),
    symptomCatalog: {
      physical: [],
      sensory: [],
      mental_emotional: [],
      positive_states: [],
    },
    analysisMode: 'fallback',
    lastMetrics: null,
  };

  dom.sourceLink.href = FEED_CONFIG.sourcePage;
  dom.sourceOriginChip.textContent = sourceMeta.sourceLabel;
  dom.sourceCadenceChip.textContent = sourceMeta.cadenceLabel;
  dom.sourceModeChip.textContent = 'Mode menunggu';
  renderStatus(dom, state);
  renderNoaa(dom, state.noaa);
  rerenderDashboard(dom, state);
  renderHeroClock(dom);

  dom.liveImage.addEventListener('load', () => {
    state.loading = false;
    state.error = '';
    state.lastUpdated = Date.now();
    renderStatus(dom, state);
    analyzeLoadedImage(dom, state, state.noaa).catch(() => {
      state.lastMetrics = null;
      state.analysisMode = 'fallback';
      rerenderDashboard(dom, state);
    });
  });

  dom.liveImage.addEventListener('error', () => {
    if (state.feedIndex < state.feedCandidates.length - 1) {
      state.feedIndex += 1;
      dom.sourceOriginChip.textContent = sourceMeta.sourceLabel;
      dom.sourceCadenceChip.textContent = sourceMeta.cadenceLabel;
      dom.sourceModeChip.textContent = `Mode ${state.feedCandidates[state.feedIndex].label}`;
      dom.liveImage.src = state.feedCandidates[state.feedIndex].url;
      return;
    }

    state.loading = false;
    state.error = 'image-error';
    state.lastMetrics = null;
    state.analysisMode = 'fallback';
    renderStatus(dom, state);
    rerenderDashboard(dom, state);
  });

  dom.refreshButton.addEventListener('click', () => {
    refreshImage(dom, state);
    Promise.allSettled([loadNoaaData(dom, state), loadMoonData(state), loadSymptomsData(state)]).then(() => {
      rerenderDashboard(dom, state);
    });
  });

  Promise.allSettled([loadNoaaData(dom, state), loadMoonData(state), loadSymptomsData(state)])
    .then(() => {
      rerenderDashboard(dom, state);
    })
    .catch(() => {
      renderNoaa(dom, state.noaa);
    });

  refreshImage(dom, state);
  window.setInterval(() => refreshImage(dom, state), FEED_CONFIG.refreshMs);
  window.setInterval(() => renderHeroClock(dom), 1000);
  window.setInterval(() => {
    Promise.allSettled([loadNoaaData(dom, state), loadMoonData(state), loadSymptomsData(state)]).then(() => {
      rerenderDashboard(dom, state);
    });
  }, FEED_CONFIG.refreshMs);
}
