# Schumann Resonance Live Indonesia

Static site berbahasa Indonesia untuk memantau spectrogram Schumann Resonance secara live dari sumber publik, lengkap dengan status feed, ringkasan singkat, dan tampilan observatorium modern.

## Jalankan Lokal

1. Pastikan Node.js tersedia.
2. Jalankan `npm run preview`
3. Buka `http://localhost:4173`

## Test

Jalankan `npm test`

## Deploy

Project ini bisa dipublish langsung ke host static site seperti Netlify, Vercel, GitHub Pages, atau Cloudflare Pages karena seluruh app hanya terdiri dari file statis:

- `index.html`
- `styles.css`
- `app.js`
- `site.webmanifest`
- `favicon.svg`

Jika host mendukung build command, cukup biarkan kosong atau gunakan command test terpisah sebelum deploy.

## Catatan

Feed utama saat ini memakai gambar spectrogram publik dari Tomsk Space Observing System. Jika sumber publik berubah atau sedang offline, dashboard akan menampilkan fallback status error di UI.
