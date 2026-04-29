# Desain Halaman Web Schumann Resonance Live Indonesia

## Ringkasan

Tujuan proyek ini adalah membuat halaman web statis berbahasa Indonesia yang menampilkan grafik Schumann Resonance secara live update dengan pengalaman yang mirip secara fungsi dengan `schumannresonance.today`, tetapi dengan tone campuran: data ilmiah yang jelas dan ringkasan harian yang ringan serta mudah dipahami.

Halaman harus bisa langsung dibuka dan dideploy sebagai static site tanpa backend. Karena itu, sumber data utama diprioritaskan pada feed publik yang dapat ditampilkan langsung dari browser, terutama gambar spectrogram live yang diperbarui berkala. Data pendukung hanya ditambahkan jika dapat diakses secara stabil dari sisi client; jika tidak tersedia, UI harus tetap berfungsi dengan fallback yang jelas.

## Sasaran Produk

- Menampilkan spectrogram Schumann Resonance live sebagai fokus utama halaman.
- Menyajikan pengalaman dalam bahasa Indonesia.
- Memberikan konteks ilmiah singkat agar pengguna memahami apa yang dilihat.
- Menambahkan ringkasan harian yang ringan tanpa berubah menjadi klaim pseudo-sains.
- Tetap berfungsi sebagai static site tanpa server-side processing.
- Tetap usable saat sumber eksternal gagal dimuat atau diblokir CORS.

## Batasan dan Asumsi

- Aplikasi tidak memiliki backend atau proxy.
- Sumber data Schumann Resonance yang realistis untuk static site kemungkinan besar berupa gambar spectrogram live, bukan API numerik resmi yang stabil.
- Data pendukung seperti space weather atau indeks geomagnetik hanya akan dipakai bila bisa diambil dari browser secara aman.
- Halaman ini bersifat informatif dan edukatif, bukan alat ilmiah presisi tinggi atau alat medis.
- Workspace saat ini bukan repo git, sehingga dokumen desain tidak dapat di-commit dalam kondisi sekarang.

## Pendekatan yang Dipertimbangkan

### Opsi 1: Static page dengan spectrogram live + auto-refresh

Ini adalah pendekatan paling sederhana dan paling sesuai dengan kebutuhan deploy statis. Halaman mengambil gambar spectrogram dari sumber publik, menampilkan waktu refresh, dan menyusun ringkasan informatif di sekitar feed tersebut.

Kelebihan:

- Paling mudah dideploy.
- Risiko integrasi paling rendah.
- Tetap memberi pengalaman live yang nyata.

Kekurangan:

- Tidak menjamin data numerik detail seperti amplitudo/frekuensi hasil parsing.
- Bergantung pada kestabilan sumber gambar publik.

### Opsi 2: Static page dengan spectrogram live + API pendukung client-side

Pendekatan ini menambah data lain seperti Kp-index atau space weather jika endpoint publik bisa dipanggil langsung dari browser.

Kelebihan:

- Dashboard terasa lebih kaya dan informatif.
- Masih bisa dideploy sebagai static site.

Kekurangan:

- Rentan masalah CORS atau rate limit.
- Perlu fallback yang lebih hati-hati.

### Opsi 3: Backend/proxy ringan

Pendekatan ini memungkinkan parsing feed, normalisasi data, dan konsistensi lebih baik.

Kelebihan:

- Paling fleksibel dan kuat secara teknis.
- Bisa menghasilkan angka live turunan dari feed utama.

Kekurangan:

- Tidak cocok dengan syarat tanpa backend.
- Menambah biaya deploy dan kompleksitas operasional.

## Pendekatan Terpilih

Pendekatan yang dipilih adalah kombinasi Opsi 1 dan sebagian Opsi 2:

- Feed utama menggunakan spectrogram live publik yang di-refresh otomatis.
- Data pendukung hanya ditampilkan jika dapat diakses langsung dari browser.
- Seluruh halaman tetap berfungsi meskipun hanya feed utama yang tersedia.

Rekomendasi ini paling sesuai dengan kebutuhan "bisa langsung dibuka/deploy" sambil tetap menghadirkan nuansa live update yang nyata.

## Arsitektur

Sistem terdiri dari satu halaman statis dengan JavaScript client-side ringan:

1. Modul konfigurasi sumber data
   Menyimpan URL feed spectrogram utama, interval refresh, label sumber, serta konfigurasi endpoint pendukung.

2. Modul pemuat feed live
   Bertugas merender gambar spectrogram, menambahkan cache-busting query string, memantau keberhasilan/gagal muat, dan memperbarui status terakhir.

3. Modul status dan ringkasan
   Menghasilkan ringkasan harian ringan berdasarkan status feed yang tersedia, waktu pembaruan, dan data pendukung yang berhasil dimuat.

4. Modul UI dashboard
   Mengelola hero, kartu statistik, panel grafik, edukasi, error state, dan responsive layout.

5. Modul fallback
   Menangani kegagalan fetch, menampilkan pesan yang ramah, serta memastikan area dashboard lain tidak rusak jika sumber tertentu gagal.

## Komponen Halaman

### 1. Hero

Bagian atas halaman menampilkan:

- Judul utama dalam bahasa Indonesia.
- Subtitle singkat yang menjelaskan bahwa ini monitor live Schumann Resonance.
- Badge status seperti `Live`, `Memuat`, atau `Sumber Bermasalah`.
- Waktu pembaruan terakhir.
- Tombol aksi seperti `Muat Ulang` dan `Lihat Sumber`.

### 2. Panel Grafik Live

Ini adalah fokus utama halaman:

- Menampilkan gambar spectrogram live dari sumber publik.
- Otomatis refresh dengan interval terkontrol.
- Menyediakan indikator loading dan error.
- Menampilkan caption sumber dan penjelasan singkat mengenai jeda update.
- Mendukung tampilan besar di desktop dan tetap nyaman di mobile.

### 3. Ringkasan Hari Ini

Panel ini menyajikan interpretasi ringan dalam bahasa Indonesia:

- Narasi singkat tentang kondisi grafik saat ini.
- Penjelasan bernada hati-hati, misalnya "aktivitas tampak tenang" atau "terlihat lonjakan intensitas pada beberapa pita".
- Label yang menegaskan bahwa ringkasan ini bersifat informatif, bukan diagnosis atau klaim ilmiah final.

Ringkasan akan berbasis aturan sederhana dan observasi feed, bukan model AI eksternal.

### 4. Data Pendukung

Bagian ini berisi:

- Frekuensi harmonik Schumann referensi: 7.83, 14.3, 20.8, 27.3, 33.8 Hz.
- Kartu status untuk data tambahan seperti Kp-index jika tersedia.
- Status sumber data: aktif, tertunda, gagal, atau tidak tersedia.

Jika API pendukung tidak tersedia, kartu tetap tampil dengan label fallback seperti "Belum tersedia dari browser".

### 5. Panel Edukasi

Bagian ini menjelaskan:

- Apa itu Schumann Resonance.
- Cara membaca spectrogram.
- Arti warna atau intensitas secara umum.
- Batasan interpretasi data.

Tujuannya agar pengunjung awam tetap bisa memahami konteks tanpa harus membuka sumber lain.

## Alur Data

### Feed utama

Saat halaman dibuka:

1. Client menyiapkan URL spectrogram utama.
2. Client menambahkan parameter cache-busting agar browser meminta versi terbaru.
3. UI menampilkan status loading.
4. Jika gambar berhasil dimuat, UI memperbarui status ke live dan mencatat waktu pembaruan.
5. Setelah interval tertentu, URL gambar diperbarui kembali agar feed tampak terus bergerak.

### Data pendukung

1. Client mencoba memanggil endpoint pendukung yang diizinkan browser.
2. Bila berhasil, data diringkas ke kartu statistik.
3. Bila gagal, kartu tetap tampil dengan state tidak tersedia.

### Ringkasan

Ringkasan dibangun dari:

- Status keberhasilan feed utama.
- Umur pembaruan terakhir.
- Data pendukung yang berhasil dimuat.
- Template narasi yang aman dan tidak berlebihan.

## Error Handling

UI harus menangani kasus berikut:

- Gambar spectrogram gagal dimuat.
- Gambar terlalu lama tidak berubah.
- API pendukung gagal karena CORS, timeout, atau sumber offline.
- Pengguna membuka halaman dalam koneksi lambat.

Perilaku yang diinginkan:

- Hero menampilkan status yang jujur dan mudah dipahami.
- Panel grafik menunjukkan placeholder/error card yang informatif.
- Tombol `Muat Ulang` selalu tersedia.
- Bagian edukasi dan harmonik tetap tampil meskipun feed utama gagal.

## Desain Visual

Bahasa visual yang dipilih adalah observatorium modern:

- Latar bernuansa malam, biru tua, cyan, dan hijau aurora.
- Panel semi-transparan dengan kontras tinggi untuk keterbacaan.
- Fokus visual pada grafik live.
- Tipografi modern dan tegas, dengan nuansa teknis tetapi tetap ramah.
- Animasi ringan untuk loading, badge status, dan transisi kartu.

Desain harus terasa serius dan modern, bukan mistik atau sensasional.

## Responsive Behavior

### Desktop

- Grafik live menjadi elemen paling dominan.
- Ringkasan dan data pendukung dapat diletakkan sebagai panel samping atau grid.

### Mobile

- Grafik live tetap tampil di urutan awal.
- Kartu informasi ditumpuk vertikal.
- Tombol aksi cukup besar untuk disentuh.
- Teks penjelasan tetap ringkas dan terbaca.

## Konten Bahasa Indonesia

Semua copy utama akan ditulis dalam bahasa Indonesia:

- Judul dan subtitle halaman.
- Label status.
- Penjelasan harmonik.
- Ringkasan harian.
- Pesan error dan fallback.

Istilah teknis seperti `Hz`, `Kp-index`, `harmonik`, dan `spectrogram` boleh dipertahankan bila lebih jelas daripada padanan penuh.

## Aksesibilitas

- Kontras warna harus cukup tinggi.
- Gambar live harus memiliki alt text deskriptif.
- Status penting tidak boleh hanya mengandalkan warna.
- Tombol refresh harus dapat diakses keyboard.
- Struktur heading harus logis.

## Strategi Pengujian

Pengujian implementasi nanti harus mencakup:

- Load awal halaman berhasil.
- Refresh berkala memperbarui sumber gambar.
- State loading, success, dan error tampil benar.
- Layout tetap baik di desktop dan mobile.
- Kartu fallback muncul saat fetch data pendukung gagal.
- Copy Indonesia tampil konsisten.

## Implementasi yang Direncanakan

Implementasi akan fokus pada satu halaman statis yang dapat dibuka langsung:

- `index.html` untuk struktur dashboard.
- `styles.css` untuk visual dan responsive layout.
- `app.js` untuk refresh feed live, status UI, ringkasan, dan data pendukung.

Jika dibutuhkan, dapat ditambahkan folder aset kecil untuk ikon atau ilustrasi pendukung, tetapi inti solusi tetap sederhana dan portable.

## Risiko Utama

- Feed publik bisa berubah URL atau kebijakannya.
- Beberapa sumber mungkin tidak mengizinkan embedding lintas-origin.
- Data live numerik sangat terbatas tanpa backend.
- Ringkasan otomatis harus tetap berhati-hati agar tidak memberi kesan klaim ilmiah yang berlebihan.

## Keputusan Final

- Produk berbentuk static site berbahasa Indonesia.
- Fokus utama adalah spectrogram Schumann Resonance live yang di-refresh otomatis.
- Data pendukung hanya bersifat opportunistic dan harus punya fallback.
- Tone konten adalah campuran ilmiah dan ringan, tetapi tetap bertanggung jawab.
- Tidak ada backend pada fase ini.
