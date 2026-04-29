import { MOON_CONFIG } from './config.js';
import { formatIndonesiaDateKey } from './feed.js';

export function buildMoonData(input = Date.now()) {
  const date = new Date(input);
  const synodicMonth = 29.53058867;
  const knownNewMoon = new Date('2026-01-29T12:36:00Z').getTime();
  const daysSince = (date.getTime() - knownNewMoon) / 86400000;
  const age = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  const illumination = Math.round((1 - Math.cos((2 * Math.PI * age) / synodicMonth)) * 50);

  let phaseLabel = 'New Moon';
  if (age > 1.8 && age <= 6.9) phaseLabel = 'Waxing Crescent';
  else if (age > 6.9 && age <= 8.9) phaseLabel = 'First Quarter';
  else if (age > 8.9 && age <= 13.9) phaseLabel = 'Waxing Gibbous';
  else if (age > 13.9 && age <= 15.9) phaseLabel = 'Full Moon';
  else if (age > 15.9 && age <= 20.9) phaseLabel = 'Waning Gibbous';
  else if (age > 20.9 && age <= 22.9) phaseLabel = 'Last Quarter';
  else if (age > 22.9) phaseLabel = 'Waning Crescent';

  return {
    illuminationPercent: illumination,
    phaseLabel,
    sourceLabel: 'Fallback astronomi lokal',
  };
}

export function normalizeMoonPhaseResponse(rows) {
  const latest = Array.isArray(rows) ? rows.at(-1) : null;

  if (!latest || typeof latest !== 'object') {
    return null;
  }

  const illuminationPercent = Math.round(
    Number.parseFloat(latest.Illumination ?? latest.illumination),
  );
  const phaseLabel = String(latest.Phase ?? latest.phase ?? '').trim();
  const ageDays = Number.parseFloat(latest.Age ?? latest.age);

  if (!phaseLabel || !Number.isFinite(illuminationPercent)) {
    return null;
  }

  return {
    illuminationPercent,
    phaseLabel,
    ageDays: Number.isFinite(ageDays) ? ageDays : null,
    sourceLabel: 'FarmSense Moon API',
  };
}

export function buildMoonApiCandidates(input = Date.now()) {
  return [
    {
      url: `${MOON_CONFIG.localApiUrl}?date=${formatIndonesiaDateKey(input)}`,
      sourceLabel: 'USNO Moon API via local proxy',
    },
  ];
}

export function normalizeMoonDailyResponse(payload) {
  const data = payload?.properties?.data ?? payload?.data ?? payload;
  const phaseLabel = String(data?.curphase ?? data?.phase ?? '').trim();
  const illuminationPercent = Math.round(
    Number.parseFloat(data?.fracillum ?? data?.illumination ?? data?.illum ?? ''),
  );

  if (!phaseLabel || !Number.isFinite(illuminationPercent)) {
    return null;
  }

  return {
    phaseLabel,
    illuminationPercent,
    sourceLabel: 'USNO Moon API',
  };
}
