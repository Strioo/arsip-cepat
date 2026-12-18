# Desain: Arsip Cepat (Binary Search Rekam Medis)

Tugas Besar Analisis Kompleksitas Algoritma, semester ganjil 2026/2027.
Mockup acuan: `mockup.html` (versi 3, palet hijau operasi).

## 1. Maksud

Website untuk melihat dan mengukur langsung perbedaan efisiensi Binary Search
**iteratif** dan **rekursif** pada data rekam medis pasien yang sudah diurutkan
(berdasarkan usia atau nomor rekam medis). Website ini menjadi bahan demo
presentasi dan sumber data grafik untuk laporan.

Pesan utama yang harus terlihat: keduanya berada di kelas waktu yang sama,
Θ(log n). Perbedaannya hanya pada konstanta waktu (overhead pemanggilan fungsi)
dan memori: O(1) untuk iteratif, O(log n) untuk rekursif.

## 2. Tujuan, bukan-tujuan, anti-tujuan

**Tujuan (sesuai rubrik):**
- Kelima fitur wajib:
  - antarmuka utama
  - pilihan iteratif/rekursif
  - pengaturan input size
  - tabel perbandingan running time
  - grafik running time
- Kedua implementasi benar dan teruji (bobot 25% + 25%).
- Ukuran input beragam dan mencakup skenario terbaik, rata-rata, dan terburuk (15%).
- Grafik akurat dan mudah dibaca di proyektor (10%).

**Bukan tujuan:**
- Backend atau server.
- Login.
- Database.
- Mode malam.
- Versi Python.
- Laporan itu sendiri. Website hanya menyediakan angka dan grafiknya.

**Anti-tujuan (gagal meskipun "jalan"):**
- Angka waktu berupa noise, misalnya 0 ms atau melompat-lompat, sehingga grafik tidak bermakna.
- Waktu sorting ikut terukur.
- Layar penuh informasi yang berebut perhatian.
- Tampilan template generik.

## 3. Batasan

- Next.js, di-deploy ke Vercel.
- Semua komputasi berjalan di browser pengguna.
- Bahasa antarmuka Indonesia. Kode dan identifier dalam bahasa Inggris.
- Dataset: Healthcare Dataset (Kaggle, prasad22), sekitar 55.500 baris, tanpa kolom ID dan tanpa kode diagnosis.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| **A. Next.js statis, semua dihitung di browser** (dipilih) | Deploy paling sederhana, tidak ada server yang bisa gagal saat demo, pengukuran di mesin lokal lebih stabil | Presisi timer browser terbatas, sehingga perlu pengulangan dan median |
| B. Next.js + Python serverless di Vercel | Timer `perf_counter_ns` presisi | Noise dari CPU bersama dan cold start, batas durasi dan ukuran bundle, lebih banyak titik gagal |

A dipilih bersama pada sesi brainstorming.

## 5. Keputusan yang sudah disepakati

**Arah visual:**
- Latar netral putih/abu.
- **Satu warna aksen, hijau operasi `#007A63`**, hanya untuk hal yang sedang difokuskan:
  - map yang dibuka,
  - tombol utama,
  - seri iteratif,
  - angka kunci di kalimat hasil.
- Seri rekursif memakai abu gelap `#5B616B`.
- Font Atkinson Hyperlegible Next untuk teks dan Atkinson Hyperlegible Mono untuk kode.
- Mockup v3 adalah acuan tampilan.

**Interaksi:**
- Satu tombol utama per halaman.
- Detail ditampilkan bertahap lewat panel "Lihat …".
- Satu klik "Langkah berikutnya" sama dengan membuka satu map.

**Halaman:**

| Rute | Isi utama | Isi di balik "Lihat …" |
|---|---|---|
| `/` Beranda | Judul, satu paragraf, diagram belahan 55.500 menjadi 1 map, tombol ke Cara kerja | — |
| `/cara-kerja` | Input usia, pilihan versi, tombol langkah, rak 15 map (low/mid/high), satu kalimat narasi, hitungan map dibuka | Kode dengan baris aktif disorot, penjelasan memori, tumpukan pemanggilan (rekursif) |
| `/ukur` | Versi (keduanya/iteratif/rekursif), posisi data (terbaik/rata-rata/terburuk), tombol ukur, kalimat kesimpulan, grafik atau tabel (bergantian), grafik waktu atau langkah | Pemilihan jumlah data (1 sampai 1.000.000, ditambah n kustom ≤ 5.000.000) |
| `/cari-pasien` | Cari berdasarkan usia atau nomor RM, kalimat hasil, batang perbandingan dengan pencarian satu per satu | Daftar pasien (8 baris, lalu "Tampilkan semua") |

**Pengukuran:**
- Setiap ukuran n memakai 256 target sesuai skenario:
  - terbaik: elemen tengah,
  - terburuk: nilai yang tidak ada, bergantian di bawah minimum dan di atas maksimum,
  - rata-rata: elemen acak.
- Pemanasan 2.000 panggilan.
- Jumlah ulangan dilipatgandakan sampai satu batch ≥ 8 ms.
- Ambil median dari 7 batch. Satuan hasilnya nanodetik per pencarian.
- Jumlah langkah (perbandingan) dihitung terpisah dan harus sekitar ⌊log₂ n⌋ + 1 pada skenario terburuk.

**Cari pasien:**
- Memakai varian lower bound, dua kali (t dan t + 1), untuk mengambil semua pasien dengan kunci yang sama.
- Tersedia dalam versi iteratif dan rekursif.

## 6. Keputusan saya (bisa dikoreksi)

1. **Bahasa:** TypeScript dengan App Router dan `output: "export"` (situs statis penuh).
2. **Styling:** CSS Modules ditambah CSS variables yang diambil dari mockup, tanpa Tailwind atau shadcn. Desainnya sudah menjauh dari kit komponen, dan CSS biasa lebih mudah dijelaskan saat presentasi.
3. **Grafik:** komponen SVG buatan sendiri, tanpa library chart. Grafiknya hanya garis dan titik dengan sumbu-x logaritmik. SVG lebih tajam di proyektor dan tidak menambah dependency.
4. **Pengukuran di Web Worker**, supaya halaman tidak macet saat n besar dan progres tetap bisa ditampilkan.
5. **Data benchmark:**
   - untuk n ≤ 55.500, dipakai nomor RM asli dari dataset (unik dan urut);
   - untuk n lebih besar, deret dilanjutkan secara sintetis dengan pola yang sama.

   Ini dicatat di halaman dan di laporan. Waktu pembuatan array dan sorting tidak ikut diukur.
6. **Nomor rekam medis:** dataset tidak punya ID, jadi setiap baris diberi `RM-` + nomor urut baris asli (misalnya RM-000001). Ini didokumentasikan sebagai bagian praproses.
7. **Praproses data:** skrip Node `scripts/prepare-data.mjs` membaca CSV Kaggle, lalu menulis JSON ringkas (nomor RM, nama, usia, jenis kelamin, kondisi, golongan darah) ke `public/data/`. JSON ini dimuat hanya di halaman Cari pasien.
8. **Unduh hasil sebagai CSV** di halaman Ukur. Ini tambahan kecil dari saya supaya grafik di laporan bisa dibuat dari angka yang sama persis.
9. **Pengujian:** Vitest (dev dependency) untuk:
   - kecocokan iteratif dan rekursif pada array acak, termasuk kosong, satu elemen, dan duplikat;
   - kebenaran lower bound;
   - jumlah langkah terburuk.
10. **Aksesibilitas:** fokus keyboard terlihat, `aria-live` untuk narasi dan kesimpulan, dan `prefers-reduced-motion` dihormati.

## 7. Diserahkan ke pembangun

Struktur folder komponen, nama file, detail animasi transisi rak, dan teks kecil selama tetap mengikuti nada mockup.

## 8. Risiko dan hal yang perlu dicek

- **Lisensi dataset Kaggle:** cek halaman dataset. Jika tidak boleh didistribusikan ulang, JSON jangan di-commit ke repo publik.
- **Waktu absolut berbeda antar laptop:** wajar. Laporan cukup membahas pola dan rasionya.
- **Ukuran JSON:** sekitar 3–5 MB sebelum kompresi. Diterima karena hanya dimuat di satu halaman.
