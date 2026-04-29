export function normalizeKpSeries(rows) {
  const points = rows
    .flatMap((row, index) => {
      if (Array.isArray(row)) {
        if (index === 0 && row[0] === 'time_tag') {
          return [];
        }

        return [
          {
            time: row[0],
            value: Number.parseFloat(row[1]),
          },
        ];
      }

      return [
        {
          time: row.time_tag,
          value: Number.parseFloat(row.Kp ?? row.kp),
        },
      ];
    })
    .filter((point) => Number.isFinite(point.value));
  const latestValue = points.at(-1)?.value ?? null;
  let levelLabel = 'Tidak tersedia';

  if (latestValue != null) {
    if (latestValue >= 8) {
      levelLabel = 'Badai ekstrem';
    } else if (latestValue >= 6) {
      levelLabel = 'Badai sedang';
    } else if (latestValue >= 5) {
      levelLabel = 'Badai minor';
    } else if (latestValue >= 4) {
      levelLabel = 'Tidak menentu';
    } else if (latestValue >= 2) {
      levelLabel = 'Sedikit aktif';
    } else {
      levelLabel = 'Tenang';
    }
  }

  return { latestValue, levelLabel, points };
}

export function normalizeSolarWindSample(rows) {
  const latest = rows
    .slice(1)
    .map((row) => ({
      density: Number.parseFloat(row[1]),
      speed: Number.parseFloat(row[2]),
    }))
    .filter((row) => Number.isFinite(row.density) && Number.isFinite(row.speed))
    .at(-1);

  if (!latest) {
    return {
      speed: null,
      density: null,
      speedLabel: 'Tidak tersedia',
    };
  }

  let speedLabel = 'Lambat';
  if (latest.speed > 600) {
    speedLabel = 'Sangat cepat';
  } else if (latest.speed > 450) {
    speedLabel = 'Cepat';
  } else if (latest.speed > 350) {
    speedLabel = 'Normal';
  }

  return {
    speed: latest.speed,
    density: latest.density,
    speedLabel,
  };
}

export function normalizeXraySeries(rows) {
  const points = rows
    .map((row) => ({
      time: row.time_tag,
      flux: Number.parseFloat(row.flux),
    }))
    .filter((row) => Number.isFinite(row.flux));
  const latestFlux = points.at(-1)?.flux ?? null;
  let flareClass = 'Tidak tersedia';

  if (latestFlux != null) {
    if (latestFlux >= 1e-4) {
      flareClass = 'X';
    } else if (latestFlux >= 1e-5) {
      flareClass = 'M';
    } else if (latestFlux >= 1e-6) {
      flareClass = 'C';
    } else if (latestFlux >= 1e-7) {
      flareClass = 'B';
    } else {
      flareClass = 'A';
    }
  }

  return {
    latestFlux,
    flareClass,
    points,
  };
}
