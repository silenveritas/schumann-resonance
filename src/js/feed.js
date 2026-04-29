export function buildLiveImageUrl(
  baseUrl,
  timestamp = Date.now(),
  options = { cacheBust: true },
) {
  if (options.cacheBust === false) {
    return baseUrl;
  }

  const separator = baseUrl.includes('?') ? '&' : '?';
  return `${baseUrl}${separator}ts=${timestamp}`;
}

export function buildFeedImageCandidates({
  imageUrl,
  cacheBust = true,
  proxyUrl = '',
}) {
  const candidates = [
    {
      url: buildLiveImageUrl(imageUrl, Date.now(), { cacheBust }),
      label: 'langsung',
    },
  ];

  if (proxyUrl) {
    candidates.push({
      url: proxyUrl,
      label: 'proxy',
    });
  }

  return candidates;
}

export function buildAnalysisImageCandidate({
  imageUrl,
  analysisUrl = '',
  cacheBust = true,
  timestamp = Date.now(),
}) {
  const baseUrl = analysisUrl || imageUrl;
  return {
    url: buildLiveImageUrl(baseUrl, timestamp, { cacheBust }),
    label: analysisUrl ? 'proxy-analisis' : 'langsung-analisis',
  };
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
      body: 'Sumber live sedang bermasalah. Grafik utama belum bisa dimuat, tetapi panduan membaca, harmonik referensi, dan tautan sumber masih tersedia.',
    };
  }

  const freshness =
    ageMinutes <= 1
      ? 'baru saja diperbarui'
      : `diperbarui sekitar ${ageMinutes} menit lalu`;

  return {
    title: 'Hari ini',
    body: `Aktivitas Schumann Resonance sedang dipantau secara live dan ${freshness}. Kondisi Kp saat ini ${kpLabel}, jadi halaman ini cocok dipakai untuk melihat konteks umum grafik dengan nada yang tenang dan informatif.`,
  };
}

export function buildCurrentSummary({
  analysisLevel,
  kpLabel,
  feedStatus,
  sourceMode,
}) {
  return {
    title: 'Saat ini',
    body: `Feed ${feedStatus.toLowerCase()} melalui mode ${sourceMode}. Kondisi visual terbaru berada pada level ${analysisLevel.toLowerCase()}, sementara konteks geomagnetik NOAA menunjukkan keadaan ${kpLabel.toLowerCase()}. Untuk pembaca umum maupun refleksi energi, kondisi ini cocok dibaca sebagai momen check-in yang ringan dan sadar konteks.`,
  };
}

export function buildSourceMeta({ name, cadenceMinutes }) {
  return {
    sourceLabel: `Sumber: ${name}`,
    cadenceLabel: `Pembaruan sekitar tiap ${cadenceMinutes} menit`,
  };
}

export function formatLastUpdated(isoString) {
  const date = new Date(isoString);

  return `Pembaruan terakhir ${date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function formatIndonesianDateTimeParts(input = Date.now()) {
  const date = new Date(input);
  return {
    dateLabel: date.toLocaleDateString('id-ID', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Jakarta',
    }),
    timeLabel: date.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      timeZone: 'Asia/Jakarta',
    }),
  };
}

export function formatIndonesiaDateKey(input = Date.now()) {
  return new Date(input).toLocaleDateString('en-CA', {
    timeZone: 'Asia/Jakarta',
  });
}

export function getVisualMessage({ loading, error }) {
  if (loading) {
    return 'Memuat feed live Schumann Resonance...';
  }

  if (error) {
    return 'Gagal memuat sumber live. Coba muat ulang beberapa saat lagi.';
  }

  return 'Feed live aktif dan terus diperbarui.';
}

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
