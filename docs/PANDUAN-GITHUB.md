# Panduan push Arsip Cepat ke GitHub (3 orang)

Proyek ini dibagi menjadi 3 paket. Setiap orang push paketnya sendiri dari akun GitHub masing-masing.

| Paket | Siapa | Isi | Halaman |
|---|---|---|---|
| `bagian-A-ketua.zip` | A (ketua) | Konfigurasi proyek, layout dan header, tema, komponen `Segmented`, validasi input, **binary search iteratif dan rekursif**, logika langkah (`trace.ts`), README, docs | Beranda `/` |
| `bagian-B-cara-kerja-cari-pasien.zip` | B | Rak animasi (`Shelf`), tampilan kode (`CodeView`), lower bound, script data CSV ke JSON, modul pasien | Cara kerja `/cara-kerja`, Cari pasien `/cari-pasien` |
| `bagian-C-ukur-kecepatan.zip` | C | Mesin benchmark, Web Worker, grafik SVG, tabel hasil, unduh CSV | Ukur kecepatan `/ukur` |

**Urutannya:** A push duluan. Setelah itu B dan C boleh push bersamaan, karena file mereka tidak saling bertabrakan. Setiap tahap sudah dicoba dan lulus tes serta build: A saja, A+B, A+C, dan A+B+C.

> Sebelum presentasi, pastikan setiap orang bisa menjelaskan kode di paketnya sendiri. Dosen biasanya bertanya ke orang yang namanya ada di commit.

---

## Persiapan (semua orang, sekali saja)

1. Pasang Git dan Node.js versi 20.9 atau lebih baru.
2. Atur identitas Git **dengan akun GitHub masing-masing**. Nama ini yang muncul di riwayat commit.

   ```bash
   git config --global user.name "Nama Kamu"
   git config --global user.email "email-akun-github@contoh.com"
   ```

3. Login ke GitHub dari terminal. Cara paling mudah adalah lewat GitHub CLI dengan perintah `gh auth login`. Cara lain, saat diminta password ketika push, masukkan Personal Access Token.

---

## Langkah A (ketua)

1. Di github.com, klik **New repository** dan beri nama `arsip-cepat`. **Jangan** centang README atau .gitignore.
2. Ekstrak `bagian-A-ketua.zip`, lalu jalankan:

   ```bash
   cd arsip-cepat
   npm install
   npm test          # 39 tes lulus
   npm run build     # harus sukses
   ```

3. Push dalam beberapa commit agar riwayatnya rapi:

   ```bash
   git init -b main
   git add package.json package-lock.json tsconfig.json next.config.ts eslint.config.mjs vitest.config.mts .gitignore AGENTS.md
   git commit -m "chore: set up Next.js project"
   git add src/lib tests
   git commit -m "feat: add iterative and recursive binary search"
   git add src
   git commit -m "feat: add layout, header and home page"
   git add README.md docs
   git commit -m "docs: add README and design docs"
   git remote add origin https://github.com/USERNAME/arsip-cepat.git
   git push -u origin main
   ```

4. Buka **Settings → Collaborators → Add people** di repo, lalu undang akun B dan C.
5. (Disarankan) Buka **Settings → Branches → Add rule** untuk `main`, lalu centang *Require a pull request before merging*. Dengan begitu tidak ada yang bisa push langsung ke `main`.

## Langkah B dan C

Lakukan setelah A selesai push dan undangan collaborator sudah diterima.

```bash
git clone https://github.com/USERNAME/arsip-cepat.git
cd arsip-cepat
npm install
git switch -c fitur/cara-kerja-cari-pasien     # C: fitur/ukur-kecepatan
```

Ekstrak zip paketmu **di luar** folder repo. Isinya punya folder `arsip-cepat/` yang strukturnya sama dengan repo. Salin isi folder itu ke dalam repo, dan timpa kalau diminta. Contoh dari terminal:

```bash
cp -r ../bagian-B/arsip-cepat/. .      # C: ../bagian-C/arsip-cepat/.
```

Cek dulu sebelum commit:

```bash
npm test
npm run lint
npm run build
```

Commit per fitur, lalu push.

**B:**

```bash
git add src/components/Shelf.* src/components/CodeView.* src/app/cara-kerja
git commit -m "feat: add step-by-step Cara kerja page"
git add src/lib/search/lowerBound.ts tests/lib/search/lowerBound.test.ts
git commit -m "feat: add lower bound range search"
git add scripts tests/scripts tests/fixtures src/lib/data tests/lib/data src/app/cari-pasien
git commit -m "feat: add patient data pipeline and Cari pasien page"
git push -u origin fitur/cara-kerja-cari-pasien
```

**C:**

```bash
git add src/lib/bench tests/lib/bench
git commit -m "feat: add benchmark engine"
git add src/workers src/components/LineChart.* src/components/ResultTable.tsx src/app/ukur
git commit -m "feat: add Ukur kecepatan page with chart and table"
git push -u origin fitur/ukur-kecepatan
```

Setelah push, buka repo di GitHub, klik **Compare & pull request**, lalu buat PR ke `main`. Minta satu teman me-review dan klik **Merge**.

## Setelah semua di-merge

Semua orang jalankan:

```bash
git switch main
git pull
npm install
npm test        # 96 tes lulus
```

Untuk pekerjaan berikutnya (perbaikan, laporan), ulangi pola yang sama: buat branch baru, commit, push, lalu PR.

---

## Catatan

- **Data pasien.** File `public/data/patients.json` ada di zip B, tetapi **tidak ikut ter-push** karena tercantum di `.gitignore` (lisensi dataset Kaggle belum dicek). Bagikan file itu lewat chat ke anggota lain, atau buat ulang dengan cara ini: unduh CSV dari Kaggle, taruh di `data/raw/healthcare_dataset.csv`, lalu jalankan `npm run prepare-data`. Tanpa file ini, halaman Cari pasien menampilkan "Data pasien gagal dimuat."
- **Sebelum B atau C di-merge,** menu "Cara kerja", "Ukur kecepatan", dan "Cari pasien" di header masih mengarah ke halaman 404. Ini normal.
- **Kalau `npx tsc --noEmit` error di clone baru,** jalankan `npm run dev` atau `npm run build` sekali dulu. File `next-env.d.ts` baru dibuat oleh Next.js saat itu.
- **Jangan pernah** commit folder `node_modules`, `.next`, atau `out`. Semuanya sudah tercantum di `.gitignore`.
