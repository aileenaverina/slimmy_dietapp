# Slimmy PWA — panduan GitHub Pages

## Update dari versi Slimmy sebelumnya
1. Buka situs Slimmy lama di browser yang biasa dipakai. Masuk ke **Profil & Data → Backup & privasi**, lalu ekspor backup JSON. Simpan backup di perangkat pribadi; jangan upload backup tersebut ke GitHub.
2. Ekstrak ZIP ini. Upload **isi** paket di folder publikasi yang sama dengan index.html lama (biasanya root repo slimmy_dietapp). Ganti index.html dan tambahkan 4 file lain: manifest.json, sw.js, icon-192.png, icon-512.png. Commit kelima file bersama-sama. README ini opsional.
3. Tunggu GitHub Pages selesai deploy. Buka kembali URL HTTPS lama. Masuk ke Profil & Data → Aplikasi Slimmy, pastikan cache berstatus **Siap offline**. Jika belum, tekan Periksa kesiapan offline saat terhubung internet.
4. Android Chrome: tekan Instal aplikasi atau gunakan menu ⋮ → Instal aplikasi / Tambahkan ke layar utama. iOS Safari: Bagikan → Tambahkan ke Layar Utama. Desktop Chrome/Edge: gunakan ikon instal di bilah alamat atau pilihan instal di menu browser. Ketersediaan bergantung pada browser.
5. Untuk memastikan offline berfungsi, buka sekali saat online dan tunggu cache siap, kemudian putus koneksi dan muat ulang. Buka kembali catatan setelah tersambung internet.

## Data
- Aplikasi tetap tanpa database, akun atau server khusus. Key localStorage dan format data lama dipertahankan (slimmy-v3).
- Cache service worker berisi file aplikasi publik saja, bukan backup atau catatan kesehatan.
- Data tetap tersedia jika memakai konteks penyimpanan browser yang sama. Mode aplikasi/standalone tertentu (terutama iOS), browser lain, perangkat lain, atau alamat situs lain bisa menggunakan penyimpanan terpisah. Jika app tampak kosong, impor backup JSON pribadi melalui menu Backup & privasi.
- Jangan hapus data situs/browser jika catatan belum dibackup. Penyimpanan browser dapat hilang karena pembersihan data atau kebijakan perangkat.
- Jangan upload JSON pribadi ke repositori GitHub.

Kode aplikasi lama dan simulasi service worker telah diuji. Pemasangan PWA pada situs GitHub Pages dan perangkat nyata masih perlu diverifikasi setelah deployment.
