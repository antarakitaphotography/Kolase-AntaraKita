# Kolase Antara Kita Photography

Aplikasi web pembuat kolase foto interaktif, carousel Instagram/TikTok, dan video animasi reel berbasis kanvas HTML5 & Web Audio API.

## Fitur Utama

- **Pilihan Layout Kaya:** Puluhan template kolase klasik, editorial, mosaik, strip, buku, dan sambung panorama.
- **Dukungan Video & Audio:** Pemotong musik bawaan dengan visualisasi gelombang (*waveform*), transisi foto dinamis, dan ekspor video (MP4/WebM).
- **Video Panorama Sinkron:** Perekaman multi-slide simultan untuk slide bersambung (carousel berkesinambungan).
- **Manajemen Multi-Proyek & Auto-Save:** Menyimpan draf proyek per klien secara otomatis ke IndexedDB lokal perangkat, serta opsi ekspor/impor file `.json`.
- **Watermark & Logo Studio:** Teks atau logo PNG transparan otomatis di setiap slide dengan posisi dan transparansi fleksibel.
- **Undo / Redo:** Mendukung tombol `Undo`/`Redo` dan shortcut keyboard `Ctrl + Z` & `Ctrl + Y`.
- **Ekspor & Berbagi:** Unduh PNG/Video per slide atau sekaligus, serta tombol bagikan langsung (*Web Share API*) ke Instagram & TikTok di perangkat mobile.
- **PWA (Progressive Web App):** Dapat diinstal di HP/Desktop dan bekerja offline.

## Cara Menjalankan

Cukup buka `index.html` di browser modern (Google Chrome, Microsoft Edge, atau Safari).

Untuk mengaktifkan PWA dan audio Web API secara optimal, disarankan dihosting melalui **GitHub Pages** (HTTPS).

## Cara Deploy ke GitHub Pages

1. Buat repository baru di GitHub (misal: `kolase-antara-kita`).
2. Upload semua file dalam folder ini (`index.html`, `manifest.json`, `sw.js`, `icon-192.png`, `icon-512.png`, `README.md`).
3. Masuk ke **Settings** repository > **Pages**.
4. Pada **Branch**, pilih `main` (atau `master`) dan folder `/ (root)`, lalu klik **Save**.
5. Tunggu 1–2 menit, web app Anda akan aktif di `https://<username>.github.io/kolase-antara-kita/`.
