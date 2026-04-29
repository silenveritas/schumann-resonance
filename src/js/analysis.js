function uniqueLimited(items, limit = 4) {
  return [...new Set(items)].slice(0, limit);
}

export function isWhiteOutActive(metrics) {
  return (
    (metrics.whiteOutColumnRatio ?? 0) > 0.14 ||
    (metrics.brightAreaRatio ?? 0) > 0.26
  );
}

export function interpretSpectrogramMetrics(metrics) {
  const details = [];
  let level = 'Tenang';
  let summary = 'Pita harmonik terlihat relatif stabil dengan sedikit lonjakan tajam.';

  if (metrics.darkAreaRatio > 0.38) {
    details.push('Area gelap cukup besar, jadi kemungkinan ada bagian prediksi atau data yang belum terisi penuh.');
  }

  if (metrics.whiteOutColumnRatio > 0.12 || metrics.brightAreaRatio > 0.22) {
    details.push('Terlihat area sangat terang yang luas, menandakan fase intens atau white-out yang dominan pada sebagian jendela 24 jam.');
  }

  if (metrics.verticalBurstDensity > 0.48) {
    details.push('Burst vertikal cukup sering muncul, menandakan impuls sesaat atau aktivitas tajam pada spektrum.');
  }

  if (metrics.horizontalBandStrength > 0.58) {
    details.push('Pita harmonik utama tampak cukup jelas dan konsisten secara horizontal.');
  }

  if (
    metrics.averageBrightness > 0.7 &&
    metrics.verticalBurstDensity > 0.55
  ) {
    level = 'Lonjakan kuat';
    summary = 'Grafik menunjukkan lonjakan yang menonjol dengan area terang luas dan burst vertikal yang padat.';
  } else if (isWhiteOutActive(metrics)) {
    level = 'Lonjakan kuat';
    summary = 'Grafik menunjukkan white-out atau area terang luas yang mendominasi sebagian besar pembacaan 24 jam.';
  } else if (
    metrics.averageBrightness > 0.5 ||
    metrics.verticalBurstDensity > 0.32
  ) {
    level = 'Aktif sedang';
    summary = 'Grafik tampak lebih aktif dari kondisi tenang, dengan peningkatan intensitas di beberapa bagian.';
  } else if (metrics.darkAreaRatio > 0.45) {
    level = 'Data campuran';
    summary = 'Grafik menampilkan campuran area aktif dan area gelap, sehingga pembacaan perlu dilakukan dengan hati-hati.';
  }

  if (details.length === 0) {
    details.push('Tidak tampak burst yang dominan, sehingga pembacaan awal cenderung stabil.');
  }

  return { level, summary, details };
}

export function buildVisualAverageModel(metrics) {
  const activityScore = Math.round(
    Math.max(
      0,
      Math.min(
        100,
        metrics.averageBrightness * 35 +
          metrics.brightAreaRatio * 30 +
          metrics.whiteOutColumnRatio * 20 +
          metrics.horizontalBandStrength * 15,
      ),
    ),
  );

  let activityLabel = 'Tenang';
  if (activityScore >= 70) {
    activityLabel = 'Tinggi';
  } else if (activityScore >= 45) {
    activityLabel = 'Sedang';
  }

  let harmonicLabel = 'Lemah';
  if (metrics.horizontalBandStrength >= 0.58) {
    harmonicLabel = 'Kuat';
  } else if (metrics.horizontalBandStrength >= 0.34) {
    harmonicLabel = 'Sedang';
  }

  return {
    activityScore,
    activityValue: `${activityScore}/100`,
    activityNote: activityLabel,
    brightValue: `${Math.round((metrics.brightAreaRatio ?? 0) * 100)}%`,
    brightNote: 'Area intens terlihat',
    whiteOutValue: isWhiteOutActive(metrics) ? 'Ya' : 'Tidak',
    whiteOutNote: `${Math.round((metrics.whiteOutColumnRatio ?? 0) * 100)}% kolom dominan`,
    harmonicValue: harmonicLabel,
    harmonicNote: `${Math.round((metrics.horizontalBandStrength ?? 0) * 100)}% pita utama`,
  };
}

export function buildAnalysisFromVisualAverage(analysis, visualAverage) {
  const summary = `Aktivitas rata-rata 24 jam berada di ${visualAverage.activityValue} dengan area terang ${visualAverage.brightValue}, white-out ${visualAverage.whiteOutValue.toLowerCase()}, dan pita harmonik ${visualAverage.harmonicValue.toLowerCase()}.`;
  const details = [
    `Skor visual harian berada pada level ${visualAverage.activityNote.toLowerCase()} (${visualAverage.activityValue}).`,
    `Proporsi area terang yang terdeteksi sekitar ${visualAverage.brightValue}, sehingga intensitas visual tidak dibaca hanya dari kesan sesaat.`,
    `White-out 24 jam: ${visualAverage.whiteOutValue} (${visualAverage.whiteOutNote}).`,
    `Kekuatan pita harmonik utama saat ini: ${visualAverage.harmonicValue} (${visualAverage.harmonicNote}).`,
    ...analysis.details,
  ];

  return {
    ...analysis,
    summary,
    details,
  };
}

export function buildEnergyReflection(analysis) {
  if (analysis.level === 'Lonjakan kuat') {
    return 'Pola ini biasanya dibaca sebagai fase energi yang intens dan penuh tekanan. Yang bisa dilakukan hari ini: kurangi stimulasi berlebih, perbanyak hidrasi, lakukan grounding, mandi garam jika perlu, dan beri ruang lebih untuk istirahat sebelum mengambil keputusan penting.';
  }

  if (analysis.level === 'Aktif sedang') {
    return 'Pola ini biasanya dibaca sebagai fase energi yang bergerak dan mulai terasa naik. Yang bisa dilakukan hari ini: atur ritme lebih pelan, journaling singkat, napas sadar beberapa menit, dan pilih aktivitas yang membantu tubuh tetap stabil tanpa memaksa.';
  }

  if (analysis.level === 'Data campuran') {
    return 'Pola ini biasanya dibaca sebagai fase energi yang berubah-ubah dan tidak sepenuhnya stabil. Yang bisa dilakukan hari ini: jangan terburu-buru menilai suasana batin, cek kondisi tubuh lebih sering, dan pilih grounding ringan seperti jalan santai, mandi hangat, atau istirahat tanpa terlalu banyak input.';
  }

  if (analysis.level === 'Sumber bermasalah' || analysis.level === 'Rata-rata 24 jam terbatas') {
    return 'Pembacaan energi hari ini masih bersifat sementara. Yang bisa dilakukan: gunakan panel lain sebagai orientasi, perhatikan ritme tubuhmu sendiri, dan tunggu pembaruan berikutnya sebelum membaca arah hari secara lebih penuh.';
  }

  return 'Pola ini biasanya dibaca sebagai fase energi yang lebih tenang dan stabil. Yang bisa dilakukan hari ini: rapikan fokus, perkuat niat, meditasi ringan, dan gunakan suasana yang lebih tenang ini untuk integrasi atau pemulihan energi.';
}

export function buildSymptomPrediction({
  catalog,
  analysisLevel,
  visualAverage,
  energyScore,
  kpValue,
}) {
  const whiteOutActive = visualAverage.whiteOutValue === 'Ya';
  const physical = [];
  const sensory = [];
  const mental = [];
  const positive = [];

  if (analysisLevel === 'Lonjakan kuat' || whiteOutActive) {
    physical.push('Sakit kepala', 'Kelelahan', 'Pusing');
    sensory.push('Gangguan visual', 'Sensitif terhadap cahaya', 'Mata tegang');
    mental.push('Gelisah dari dalam', 'Masalah tidur', 'Mudah tersinggung');
  } else if (analysisLevel === 'Aktif sedang') {
    physical.push('Kelelahan', 'Nyeri otot');
    sensory.push('Tekanan telinga', 'Sensitif terhadap cahaya');
    mental.push('Kabut pikiran', 'Gelisah dari dalam');
  } else if (analysisLevel === 'Data campuran') {
    physical.push('Kelelahan', 'Gangguan pencernaan');
    sensory.push('Tinnitus', 'Tekanan telinga');
    mental.push('Kecemasan', 'Kabut pikiran', 'Kesedihan');
  } else {
    mental.push('Masalah tidur');
    positive.push('Seimbang', 'Damai batin');
  }

  if (Number.isFinite(kpValue) && kpValue >= 4) {
    physical.push('Jantung berdebar', 'Berkeringat');
    sensory.push('Migrain');
    mental.push('Hiperaktif');
  } else if (Number.isFinite(kpValue) && kpValue >= 2) {
    physical.push('Nyeri leher');
    mental.push('Mudah tersinggung');
  }

  if (energyScore.score >= 70) {
    mental.push('Mimpi intens', 'Kecemasan');
    positive.push('Berenergi', 'Kreatif');
  } else if (energyScore.score >= 50) {
    positive.push('Jernih', 'Mengalir');
  } else {
    positive.push('Belas kasih');
  }

  if (visualAverage.harmonicValue === 'Kuat') {
    positive.push('Jernih', 'Mengalir');
  } else if (visualAverage.harmonicValue === 'Lemah') {
    mental.push('Kurang motivasi');
  }

  const normalize = (sourceList, picks, limit = 4) =>
    uniqueLimited(picks.filter((item) => sourceList.includes(item)), limit);

  return {
    physical: normalize(catalog.physical || [], physical),
    sensory: normalize(catalog.sensory || [], sensory),
    mental_emotional: normalize(catalog.mental_emotional || [], mental),
    positive_states: normalize(catalog.positive_states || [], positive),
  };
}

const COSMIC_UPDATE_TEMPLATES = {
  'Lonjakan kuat': {
    title: 'Cosmic Update: Gelombang Energi Tinggi',
    focus: 'hari dengan energi tinggi dan tekanan yang lebih terasa',
    guidance:
      'Artinya, hari ini bisa terasa lebih penuh, lebih sensitif, atau lebih cepat memicu reaksi. Jika kamu mudah kewalahan, kurangi stimulasi, istirahat lebih sadar, dan lakukan grounding sebelum mengambil keputusan penting.',
  },
  'Aktif sedang': {
    title: 'Cosmic Update: Medan yang Bergerak',
    focus: 'hari yang bergerak dan mendorong penyesuaian kecil',
    guidance:
      'Artinya, ada dorongan perubahan tetapi belum terlalu berat. Cocok untuk mengecek ulang prioritas, membaca emosi dengan tenang, dan bergerak pelan tanpa memaksa hasil besar.',
  },
  'Data campuran': {
    title: 'Cosmic Update: Pola Campuran',
    focus: 'hari dengan sinyal yang berubah-ubah dan tidak sepenuhnya stabil',
    guidance:
      'Artinya, ritme hari ini bisa terasa naik-turun. Kalau suasana batin berubah cepat, jangan buru-buru menilai semuanya; lebih baik pelan-pelan lihat apa yang memang perlu dilepas dan apa yang perlu dijaga.',
  },
  Tenang: {
    title: 'Cosmic Update: Medan Tenang',
    focus: 'hari yang lebih stabil dan mendukung penataan ulang dari dalam',
    guidance:
      'Artinya, medan hari ini relatif lebih ringan. Ini waktu yang bagus untuk menata niat, merapikan fokus, dan mendengarkan tubuh tanpa terlalu banyak gangguan eksternal.',
  },
  'Rata-rata 24 jam terbatas': {
    title: 'Cosmic Update: Pembacaan Bertahap',
    focus: 'membaca konteks umum sambil menunggu pola yang lebih lengkap',
    guidance:
      'Artinya, gambaran hari ini belum penuh. Pakai update ini untuk orientasi awal saja, lalu lihat lagi setelah data visual lebih lengkap.',
  },
  'Sumber bermasalah': {
    title: 'Cosmic Update: Sinyal Belum Jelas',
    focus: 'membaca sinyal pendukung sambil menunggu feed utama pulih',
    guidance:
      'Artinya, detail utama belum bisa dibaca penuh. Untuk sementara, pakai Kp, fase bulan, dan kondisi tubuhmu sendiri sebagai patokan sampai feed kembali normal.',
  },
};

export function buildHarmonicInsights(metrics) {
  const baseStrength = Math.max(
    0.18,
    Math.min(0.95, metrics.horizontalBandStrength + metrics.averageBrightness * 0.25),
  );
  const modes = [
    { label: 'Fundamental', hz: '7.83 Hz', role: 'Pita utama yang paling sering diamati pada resonansi Schumann.' },
    { label: 'Harmonik 2', hz: '14.3 Hz', role: 'Lapisan resonansi kedua yang membantu melihat kestabilan spektrum menengah.' },
    { label: 'Harmonik 3', hz: '20.8 Hz', role: 'Mulai terasa saat aktivitas menengah ikut terangkat.' },
    { label: 'Harmonik 4', hz: '27.3 Hz', role: 'Biasanya lebih tipis dan mudah terputus oleh noise visual.' },
    { label: 'Harmonik 5', hz: '33.8 Hz', role: 'Lapisan tinggi yang paling halus dan tidak selalu tampak kuat.' },
  ];

  return modes.map((mode, index) => {
    const strength = Math.max(0.08, baseStrength - index * 0.11);
    let status = 'lemah';
    if (strength > 0.62) {
      status = 'kuat';
    } else if (strength > 0.36) {
      status = 'sedang';
    }

    return {
      ...mode,
      strength,
      status,
    };
  });
}

export function calculateEnergyScore({
  analysisLevel,
  kpValue,
  flareClass,
  averageBrightness,
}) {
  let score = 28;

  if (analysisLevel === 'Lonjakan kuat') score += 34;
  else if (analysisLevel === 'Aktif sedang') score += 20;
  else if (analysisLevel === 'Data campuran') score += 12;

  if (Number.isFinite(kpValue)) score += Math.min(18, kpValue * 3);
  if (flareClass === 'X') score += 18;
  else if (flareClass === 'M') score += 12;
  else if (flareClass === 'C') score += 8;
  else if (flareClass === 'B') score += 4;
  if (Number.isFinite(averageBrightness)) score += Math.round(averageBrightness * 20);

  score = Math.round(Math.max(0, Math.min(100, score)));

  let label = 'Stabil';
  if (score >= 75) label = 'Intense';
  else if (score >= 50) label = 'Aktif';
  else if (score >= 35) label = 'Meningkat';

  return { score, label };
}

export function buildCosmicUpdateModel({
  analysis,
  energyScore,
  kpLabel,
  moon,
}) {
  const template =
    COSMIC_UPDATE_TEMPLATES[analysis.level] || COSMIC_UPDATE_TEMPLATES['Aktif sedang'];
  const energyMood =
    energyScore.score >= 75 ? 'tinggi dan memuncak' :
    energyScore.score >= 50 ? 'aktif dan bergerak' :
    energyScore.score >= 35 ? 'meningkat dan sensitif' :
    'lebih tenang dan stabil';

  return {
    title: template.title,
    bullets: [
      `Tema hari ini: ${template.focus}.`,
      `Intensitas energi terbaca ${energyMood} dengan skor ${energyScore.score}/100.`,
      `Pendukungnya: Kp ${kpLabel.toLowerCase()} dan fase bulan ${moon.phaseLabel} ${moon.illuminationPercent}%.`,
      `Cara membacanya: bila tubuh atau emosi terasa lebih aktif dari biasanya, perlambat ritme dan pilih aktivitas yang lebih sadar.`,
    ],
    reflection: template.guidance,
  };
}

export function buildEnergyTodaySummary({ energyScore, analysisLevel }) {
  if (energyScore.label === 'Intense' || analysisLevel === 'Lonjakan kuat') {
    return 'Energi hari ini intens dan sedang berada di fase puncak.';
  }

  if (energyScore.label === 'Aktif' || analysisLevel === 'Aktif sedang') {
    return 'Energi hari ini terasa aktif dan mulai lebih bergerak.';
  }

  if (energyScore.label === 'Meningkat') {
    return 'Energi hari ini mulai meningkat, tetapi masih stabil.';
  }

  if (analysisLevel === 'Data campuran') {
    return 'Energi hari ini berubah-ubah, jadi ritmenya perlu dibaca lebih pelan.';
  }

  return 'Energi hari ini cenderung tenang dan ritmenya tetap stabil.';
}
