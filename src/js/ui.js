import { buildMoonData } from './moon.js';
import {
  buildAnalysisFromVisualAverage,
  buildCosmicUpdateModel,
  buildEnergyReflection,
  buildEnergyTodaySummary,
  buildSymptomPrediction,
  buildVisualAverageModel,
  calculateEnergyScore,
} from './analysis.js';
import {
  deriveFeedStatus,
  formatIndonesianDateTimeParts,
  formatLastUpdated,
  getVisualMessage,
} from './feed.js';

export function pulseElement(element, className = 'is-updating') {
  if (!element) {
    return;
  }

  element.classList.remove(className);
  void element.offsetWidth;
  element.classList.add(className);
}

function pulseMetricFromNode(node) {
  const card = node?.closest?.('.metric-live-card');
  if (card) {
    pulseElement(card);
  }
}

export function renderStatus(dom, state) {
  const status = deriveFeedStatus(state);
  dom.feedStatus.textContent = status.label;
  dom.feedStatus.className = `status-badge status-${status.tone}`;
  dom.visualState.textContent = getVisualMessage(state);
  dom.lastUpdated.textContent = state.lastUpdated
    ? formatLastUpdated(new Date(state.lastUpdated).toISOString())
    : 'Belum ada pembaruan';
  dom.visualShell?.classList.toggle('is-live', status.tone === 'live');
  if (status.tone === 'live') {
    pulseElement(dom.feedStatus, 'is-pulsing');
  }
}

export function renderNoaa(dom, noaaState) {
  dom.noaaKpValue.textContent =
    noaaState.kp?.latestValue != null ? noaaState.kp.latestValue.toFixed(0) : '--';
  dom.noaaKpNote.textContent = noaaState.kp?.levelLabel || 'Belum tersedia';
  dom.noaaKpBar.style.width =
    noaaState.kp?.latestValue != null
      ? `${Math.min(100, (noaaState.kp.latestValue / 9) * 100)}%`
      : '0%';
  dom.noaaWindValue.textContent =
    noaaState.wind?.speed != null ? noaaState.wind.speed.toFixed(0) : '--';
  dom.noaaWindNote.textContent = noaaState.wind?.speedLabel || 'Belum tersedia';
  dom.noaaWindBar.style.width =
    noaaState.wind?.speed != null
      ? `${Math.min(100, (noaaState.wind.speed / 900) * 100)}%`
      : '0%';
  dom.noaaXrayValue.textContent = noaaState.xray?.flareClass || '--';
  dom.noaaXrayNote.textContent =
    noaaState.xray?.latestFlux != null
      ? `Flux ${noaaState.xray.latestFlux.toExponential(1)} W/m2`
      : 'Belum tersedia';
  dom.noaaXrayBar.style.width =
    noaaState.xray?.latestFlux != null
      ? `${Math.max(
          6,
          Math.min(100, ((Math.log10(noaaState.xray.latestFlux) + 10) / 6) * 100),
        )}%`
      : '0%';
  dom.noaaUpdated.textContent = `Diperbarui ${new Date().toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })}`;
  pulseElement(dom.noaaUpdated);
}

export function renderAnalysis(dom, analysis) {
  dom.analysisTitle.textContent = analysis.level;
  dom.analysisSummary.textContent = analysis.summary;
  dom.analysisDetails.innerHTML = analysis.details
    .map((detail) => `<li>${detail}</li>`)
    .join('');
  dom.analysisReflection.textContent = buildEnergyReflection(analysis);
}

export function renderVisualAverages(dom, metrics) {
  const model = buildVisualAverageModel(metrics);
  dom.avgActivityValue.textContent = model.activityValue;
  dom.avgActivityNote.textContent = model.activityNote;
  dom.avgBrightValue.textContent = model.brightValue;
  dom.avgBrightNote.textContent = model.brightNote;
  dom.avgWhiteOutValue.textContent = model.whiteOutValue;
  dom.avgWhiteOutNote.textContent = model.whiteOutNote;
  dom.avgHarmonicValue.textContent = model.harmonicValue;
  dom.avgHarmonicNote.textContent = model.harmonicNote;
  const whiteOutLive = model.whiteOutValue === 'Ya';
  dom.avgWhiteOutCard.classList.toggle('whiteout-live', whiteOutLive);
  dom.whiteOutAlert.hidden = !whiteOutLive;
  return model;
}

function renderSymptomList(container, items) {
  container.innerHTML = items.length
    ? items.map((item) => `<span class="symptom-chip">${item}</span>`).join('')
    : '<span class="symptom-chip muted">Belum ada pola dominan</span>';
}

export function renderSymptoms(dom, state, analysis, visualAverage, energyScore) {
  const prediction = buildSymptomPrediction({
    catalog: state.symptomCatalog,
    analysisLevel: analysis.level,
    visualAverage,
    energyScore,
    kpValue: state.noaa.kp?.latestValue ?? 0,
  });

  renderSymptomList(dom.symptomsPhysical, prediction.physical);
  renderSymptomList(dom.symptomsSensory, prediction.sensory);
  renderSymptomList(dom.symptomsMental, prediction.mental_emotional);
  renderSymptomList(dom.symptomsPositive, prediction.positive_states);
}

export function renderLiveMetrics(dom, state, noaaState, analysis, metrics = {}) {
  const moon = state.moon || buildMoonData();
  const energyScore = calculateEnergyScore({
    analysisLevel: analysis.level,
    kpValue: noaaState.kp?.latestValue ?? 0,
    flareClass: noaaState.xray?.flareClass ?? 'A',
    averageBrightness: metrics.averageBrightness ?? 0.3,
  });

  dom.energyScoreValue.textContent = `${energyScore.score}`;
  dom.energyScoreLabel.textContent = energyScore.label;
  dom.energyScoreRing.style.setProperty('--energy-score', `${energyScore.score}`);
  dom.energyGaugeValue.textContent = `${energyScore.score}`;
  dom.energyGaugeLabel.textContent = energyScore.label.toUpperCase();
  dom.energyTodaySummary.textContent = buildEnergyTodaySummary({
    energyScore,
    analysisLevel: analysis.level,
  });
  dom.heroKpValue.textContent =
    noaaState.kp?.latestValue != null ? `${Math.round(noaaState.kp.latestValue)}` : '--';
  dom.heroKpNote.textContent = noaaState.kp?.levelLabel || 'Belum tersedia';
  dom.heroMoonValue.textContent = `${moon.illuminationPercent}%`;
  dom.heroMoonLabel.textContent = `${moon.phaseLabel} - ${moon.sourceLabel || 'sumber bulan publik'}`;
  dom.liveStatusValue.textContent = state.error ? 'Alert' : 'Live';
  dom.liveStatusLabel.textContent = state.error
    ? 'Feed fallback aktif'
    : `Mode ${state.feedCandidates[state.feedIndex]?.label || 'langsung'}`;

  pulseMetricFromNode(dom.energyScoreValue);
  pulseMetricFromNode(dom.heroKpValue);
  pulseMetricFromNode(dom.heroMoonValue);
  pulseMetricFromNode(dom.liveStatusValue);
  pulseElement(dom.energyScoreRing, 'is-energized');

  return { moon, energyScore };
}

export function renderCosmicUpdate(dom, payload) {
  const model = buildCosmicUpdateModel(payload);
  dom.cosmicUpdateTitle.textContent = model.title;
  dom.cosmicUpdateBullets.innerHTML = model.bullets
    .map((item) => `<li>${item}</li>`)
    .join('');
  dom.cosmicUpdateReflection.textContent = model.reflection;
}

export function renderHeroClock(dom, input = Date.now()) {
  const parts = formatIndonesianDateTimeParts(input);
  dom.heroDate.textContent = parts.dateLabel;
  dom.heroClock.textContent = `${parts.timeLabel} WIB`;
}

export function renderFallbackDashboard(dom, state, analysis, metrics) {
  const visualAverage = renderVisualAverages(dom, metrics);
  renderAnalysis(dom, buildAnalysisFromVisualAverage(analysis, visualAverage));
  const liveMeta = renderLiveMetrics(dom, state, state.noaa, analysis, {
    averageBrightness: metrics.averageBrightness,
  });
  renderSymptoms(dom, state, analysis, visualAverage, liveMeta.energyScore);
  renderCosmicUpdate(dom, {
    analysis,
    energyScore: liveMeta.energyScore,
    kpLabel: state.noaa.kp?.levelLabel || 'Belum tersedia',
    moon: liveMeta.moon,
  });
}
