# Schumann Resonance Live Indonesia

An Indonesian-language dashboard for viewing the Tomsk Schumann Resonance spectrogram, NOAA space-weather indicators, and moon-phase information. Feed status indicators distinguish available data from sources that are experiencing problems.

![Schumann Resonance Live Indonesia dashboard](docs/dashboard.png)

*Local application screenshot with the Indonesian interface. Values, timestamps, and feed availability reflect the external sources at the time of capture.*

## Dashboard contents

- Public spectrogram imagery from the Tomsk Space Observing System.
- Visual spectrogram analysis and a summary covering a 24-hour window.
- Kp index, solar wind, and X-ray readings from NOAA SWPC.
- Moon information through a local endpoint that forwards requests to USNO.

Visual summaries are the application's interpretation of an image. Space-weather measurements, spectrogram imagery, and visual interpretations each have their own source context; these summaries do not measure a user's personal condition.

## Run locally

Use Node.js 22.12+ or Node.js 24. No additional packages need to be installed.

```sh
git clone https://github.com/silenveritas/schumann-resonance.git
cd schumann-resonance
npm run preview
```

Open `http://localhost:4173`. Set the `PORT` environment variable to use a different port.

## Validation

```sh
npm test
```

## Hosting

For all features, serve the project with `node server.js` or `npm run preview` on a host that supports Node.js. The server serves the application files and the `/api/moon` endpoint.

The main page consists of static files, but static hosting alone does not provide `/api/moon`. For GitHub Pages or another static host, provide a separate moon-data backend or proxy and update `MOON_CONFIG.localApiUrl` in [`src/js/config.js`](src/js/config.js).

There is no build step. The page is in `index.html`, active JavaScript modules are in `src/js/`, styles are in `src/styles/`, and icons are in `assets/icons/`. Preserve this directory structure when deploying.

## Data sources and configuration

| Source | Used for |
| --- | --- |
| [Tomsk Space Observing System](https://sos70.ru/?page_id=47) | Public spectrogram imagery. |
| [NOAA SWPC](https://services.swpc.noaa.gov/) | Kp index, solar-wind plasma, and X-ray readings. |
| [USNO Astronomical Applications](https://aa.usno.navy.mil/) | Moon data through `/api/moon`, using Jakarta coordinates and UTC+7. |

Feed URLs and refresh intervals are configured in [`src/js/config.js`](src/js/config.js). An internet connection is required for external data. Sources can change, delay updates, restrict access, or go offline; a dashboard error does not necessarily indicate an application defect.
