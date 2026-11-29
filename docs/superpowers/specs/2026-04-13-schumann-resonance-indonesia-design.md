# Schumann Resonance Live Indonesia: Web Page Design

> Historical design specification. This document records the original implementation phase; see the repository README for the current structure and hosting requirements. Indonesian interface labels below are intentional product copy.

## Summary

The project aims to build an Indonesian-language static web page displaying a live Schumann Resonance chart, with functionality similar to `schumannresonance.today`. Its tone combines clearly presented scientific data with a concise, accessible daily summary.

The original requirement is a page that can be opened directly and deployed as a static site without a backend. Prioritize public feeds that browsers can display directly, especially regularly updated spectrogram images. Add supporting data only when it is reliably accessible from the client; otherwise, keep the interface functional with clear fallbacks.

## Product goals

- Make the live Schumann Resonance spectrogram the page's main focus.
- Provide an Indonesian-language experience.
- Give brief scientific context so visitors understand what they see.
- Add an accessible daily summary without making pseudoscientific claims.
- Operate as a static site without server-side processing.
- Remain usable when external sources fail or CORS blocks access.

## Constraints and assumptions

- This phase has no backend or proxy.
- A realistic Schumann Resonance source for a static site is likely to be live spectrogram imagery rather than a stable official numerical API.
- Use supporting data, such as space-weather or geomagnetic indices, only when browsers can retrieve it safely.
- The page is informational and educational, not a precision scientific instrument or medical tool.
- At the time of this design, the workspace is not a Git repository, so the design cannot yet be committed.

## Approaches considered

### Option 1: Static page with a live spectrogram and automatic refresh

This is the simplest approach and best matches static deployment. Fetch a public spectrogram image, show the refresh time, and present explanatory summaries around the feed.

Advantages:

- Easiest to deploy.
- Lowest integration risk.
- Provides a visible live-update experience.

Limitations:

- Does not guarantee detailed numerical readings, such as parsed amplitude or frequency values.
- Depends on the stability of a public image source.

### Option 2: Static page with a live spectrogram and client-side supporting APIs

Add data such as the Kp index or space weather when a public endpoint supports direct browser requests.

Advantages:

- A richer, more informative dashboard.
- Still compatible with static hosting.

Limitations:

- Susceptible to CORS restrictions and rate limits.
- Requires more careful fallback behavior.

### Option 3: Lightweight backend or proxy

This approach supports feed parsing, data normalization, and greater consistency.

Advantages:

- Most technically flexible approach.
- Can derive live numerical values from the primary feed.

Limitations:

- Does not meet the original no-backend requirement.
- Adds deployment cost and operational complexity.

## Selected approach

Combine Option 1 with selected parts of Option 2:

- Automatically refresh a public spectrogram as the primary feed.
- Show supporting data only when accessible directly from the browser.
- Keep the page functional when only the primary feed is available.

This approach meets the requirement for direct opening and deployment while providing visible live updates.

## Architecture

The system consists of one static page with lightweight client-side JavaScript:

1. **Data-source configuration:** stores the spectrogram URL, refresh interval, source labels, and supporting endpoint settings.
2. **Live-feed loader:** renders the spectrogram, adds cache-busting query parameters, monitors load success or failure, and updates the latest status.
3. **Status and summary module:** produces a short daily summary from feed status, update time, and successfully loaded supporting data.
4. **Dashboard interface:** manages the hero section, metric cards, chart panel, educational content, error states, and responsive layout.
5. **Fallback module:** handles failed requests, displays readable messages, and keeps other dashboard areas working when a source fails.

## Page components

### 1. Hero section

The top of the page contains:

- An Indonesian main title.
- A short subtitle explaining that this is a live Schumann Resonance monitor.
- Status labels such as `Live`, `Memuat` (loading), and `Sumber Bermasalah` (source issue).
- The last update time.
- Actions such as `Muat Ulang` (refresh) and `Lihat Sumber` (view source).

### 2. Live chart panel

This is the page's main focus:

- Display a live spectrogram image from a public source.
- Refresh automatically at a controlled interval.
- Provide loading and error indicators.
- Show source attribution and a brief explanation of the update interval.
- Support a large desktop view and a usable mobile layout.

### 3. Today's summary

Provide an accessible interpretation in Indonesian:

- A short account of the chart's current appearance.
- Cautious wording, such as “activity appears quiet” or “several bands show increased intensity.”
- A label explaining that the summary is informational, not a diagnosis or definitive scientific claim.

Use simple rules and feed observations, rather than an external AI model.

### 4. Supporting data

Include:

- Reference Schumann harmonic frequencies: 7.83, 14.3, 20.8, 27.3, and 33.8 Hz.
- Cards for additional data, such as the Kp index, when available.
- Data-source states: active, delayed, failed, or unavailable.

If a supporting API is unavailable, keep the card visible with a fallback label such as `Belum tersedia dari browser` (not available from the browser).

### 5. Educational panel

Explain:

- What Schumann Resonance is.
- How to read a spectrogram.
- The general meaning of color and intensity.
- The limits of data interpretation.

Visitors should be able to understand the context without opening another source.

## Data flow

### Primary feed

When the page opens:

1. Prepare the primary spectrogram URL.
2. Add a cache-busting parameter so the browser requests a fresh version.
3. Display the loading state.
4. If the image loads, switch to live status and record the update time.
5. Refresh the image URL after the configured interval to keep the feed updating.

### Supporting data

1. Request supporting endpoints that the browser can access.
2. Summarize successful responses in metric cards.
3. Keep cards visible in an unavailable state when requests fail.

### Summary

Build the summary from:

- Primary-feed success status.
- Time elapsed since the last update.
- Successfully loaded supporting data.
- Measured narrative templates that avoid overstating the evidence.

## Error handling

Handle these cases:

- The spectrogram image fails to load.
- The image remains unchanged for too long.
- A supporting API fails because of CORS, a timeout, or an offline source.
- A visitor opens the page over a slow connection.

Expected behavior:

- The hero displays an accurate, understandable status.
- The chart area shows an informative placeholder or error card.
- The `Muat Ulang` refresh action remains available.
- Educational content and reference harmonics remain visible even if the primary feed fails.

## Visual design

Use a modern observatory aesthetic:

- A night-sky palette with deep blue, cyan, and aurora green.
- High-contrast, translucent panels for readability.
- A visual focus on the live chart.
- Clear modern typography with a technical but approachable character.
- Subtle loading, status, and card-transition animations.

The design should feel serious and contemporary rather than mystical or sensational.

## Responsive behavior

### Desktop

- The live chart is the dominant element.
- Summary and supporting data can use side panels or a grid.

### Mobile

- Keep the live chart near the beginning of the page.
- Stack information cards vertically.
- Make actions large enough for touch input.
- Keep explanatory text concise and readable.

## Indonesian interface copy

Write the main interface copy in Indonesian:

- Page title and subtitle.
- Status labels.
- Harmonic explanations.
- Daily summary.
- Error and fallback messages.

Retain technical terms such as `Hz`, `Kp-index`, `harmonik`, and `spectrogram` when they are clearer than a fully translated alternative.

## Accessibility

- Provide sufficient color contrast.
- Give the live image descriptive alt text.
- Do not communicate important status through color alone.
- Make the refresh action keyboard accessible.
- Use a logical heading hierarchy.

## Testing strategy

Implementation tests should cover:

- Successful initial page load.
- Scheduled refresh of the image source.
- Correct loading, success, and error states.
- Usable desktop and mobile layouts.
- Fallback cards when supporting requests fail.
- Consistent Indonesian interface copy.

## Planned implementation

The original implementation focuses on one static page that can be opened directly:

- `index.html` for dashboard structure.
- `styles.css` for appearance and responsive layout.
- `app.js` for feed refresh, interface status, summaries, and supporting data.

Add a small asset directory for icons or supporting illustrations if needed, while keeping the solution simple and portable.

## Main risks

- Public-feed URLs or usage policies may change.
- Some sources may prohibit cross-origin embedding.
- Live numerical data is limited without a backend.
- Automated summaries need cautious wording to avoid overstating scientific claims.

## Final decisions

- Build an Indonesian-language static site.
- Make the automatically refreshed live spectrogram the primary focus.
- Treat supporting data as optional and provide fallbacks.
- Combine scientific context with accessible, responsible explanations.
- Use no backend in this original phase.
