# Schumann Resonance Live Indonesia

Dashboard berbahasa Indonesia untuk melihat spectrogram Schumann Resonance dari Tomsk, indikator cuaca antariksa NOAA, dan informasi fase bulan. Antarmuka menampilkan status feed agar pengguna dapat membedakan data yang tersedia dari sumber yang sedang bermasalah.

![Tampilan dashboard Schumann Resonance Live Indonesia](docs/dashboard.png)

*Screenshot aplikasi lokal. Nilai, waktu, dan ketersediaan feed mengikuti sumber eksternal pada saat pengambilan gambar.*

## Isi dashboard

- Gambar spectrogram publik dari Tomsk Space Observing System.
- Analisis visual spectrogram dan ringkasan tampilan dalam rentang 24 jam.
- Indeks Kp, angin surya, dan sinar-X dari NOAA SWPC.
- Informasi bulan melalui endpoint lokal yang meneruskan permintaan ke USNO.

Ringkasan visual merupakan interpretasi gambar dari aplikasi. Data cuaca antariksa, spectrogram, dan interpretasi tampilan memiliki konteks sumber masing-masing; ringkasan tersebut bukan pengukuran kondisi pribadi pengguna.

## Jalankan lokal

Gunakan Node.js 22.12+ atau Node.js 24. Proyek ini tidak memerlukan instalasi package tambahan.

```sh
git clone https://github.com/silenveritas/schumann-resonance.git
cd schumann-resonance
npm run preview
```

Buka `http://localhost:4173`. Port dapat diatur melalui environment variable `PORT`.

## Pemeriksaan

```sh
npm test
```

## Hosting

Untuk menjalankan seluruh fitur, layani proyek dengan `node server.js` atau `npm run preview` pada host yang menyediakan Node.js. Server melayani file aplikasi serta endpoint `/api/moon`.

Halaman dasarnya juga berupa file statis, tetapi static hosting saja tidak menyediakan `/api/moon`. Jika menggunakan GitHub Pages atau hosting statis lain, sediakan backend/proxy bulan terpisah dan sesuaikan `MOON_CONFIG.localApiUrl` di [`src/js/config.js`](src/js/config.js).

Tidak ada tahap build. Berkas halaman berada di `index.html`, JavaScript aktif di `src/js/`, CSS di `src/styles/`, dan ikon di `assets/icons/`. Pertahankan struktur folder ketika melakukan deployment.

## Sumber data dan konfigurasi

| Sumber | Digunakan untuk |
| --- | --- |
| [Tomsk Space Observing System](https://sos70.ru/?page_id=47) | Spectrogram publik. |
| [NOAA SWPC](https://services.swpc.noaa.gov/) | Indeks Kp, plasma angin surya, dan sinar-X. |
| [USNO Astronomical Applications](https://aa.usno.navy.mil/) | Data bulan melalui `/api/moon`, dengan lokasi Jakarta dan zona UTC+7. |

URL feed dan interval refresh diatur di [`src/js/config.js`](src/js/config.js). Koneksi internet diperlukan untuk data eksternal; sumber dapat berubah, menunda pembaruan, membatasi akses, atau sedang offline. Status error pada dashboard tidak selalu menunjukkan kesalahan aplikasi.
