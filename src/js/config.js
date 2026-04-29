export const FEED_CONFIG = {
  imageUrl: 'https://sos70.ru/provider.php?file=shm.jpg',
  proxyUrl: '',
  analysisUrl:
    'https://images.weserv.nl/?url=https%3A%2F%2Fsos70.ru%2Fprovider.php%3Ffile%3Dshm.jpg',
  sourceName: 'Tomsk Space Observing System',
  sourcePage: 'https://sos70.ru/?page_id=47',
  cadenceMinutes: 3,
  refreshMs: 180000,
  cacheBust: false,
};

export const NOAA_CONFIG = {
  kpUrl: 'https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json',
  windUrl: 'https://services.swpc.noaa.gov/products/solar-wind/plasma-1-day.json',
  xrayUrl: 'https://services.swpc.noaa.gov/json/goes/primary/xrays-1-day.json',
};

export const MOON_CONFIG = {
  localApiUrl: '/api/moon',
};
