# Arsip Cepat — Binary Search on Patient Records

> **Ringkasan (ID):** Situs tugas besar *Analisis Kompleksitas Algoritma* (semester ganjil 2026/2027).
> Situs ini mengimplementasikan binary search versi **iteratif** dan **rekursif**, lalu membandingkan keduanya
> pada data rekam medis (Kaggle Healthcare Dataset) yang diurutkan berdasarkan usia atau nomor RM.
> Ada empat halaman:
> - **Beranda**
> - **Cara kerja**: animasi langkah demi langkah.
> - **Ukur kecepatan**: tabel dan grafik running time untuk berbagai n, dengan skenario terbaik, rata-rata, dan terburuk.
> - **Cari pasien**: pencarian pada 55.500 data asli.
>
> Semua perhitungan berjalan di browser. Situs berupa static site dan bisa di-deploy ke Vercel.

## Features

| Page | Route | What it shows |
|---|---|---|
| Beranda | `/` | How many folders binary search opens as the shelf halves (55,500 → 1). |
| Cara kerja | `/cara-kerja` | Step-by-step trace on 15 folders. Shows iterative or recursive code, the highlighted line, memory (O(1) vs O(log n)) and the recursive call stack. |
| Ukur kecepatan | `/ukur` | Benchmark of iterative vs recursive search for n = 1 … 1,000,000, plus custom n up to 5,000,000. Covers best, average and worst scenarios. Results appear as a table or a log-scale line chart (time or steps), with a CSV download. |
| Cari pasien | `/cari-pasien` | Finds every patient with a given age or RM number through two lower-bound searches. Compares the number of folders opened against a linear scan. |

### Benchmark method

The benchmark runs in a Web Worker, so the page stays responsive. For each size n:

- It uses 256 targets.
- It makes 2,000 warm-up calls.
- It doubles the repetitions until one batch takes at least 8 ms.
- It reports the **median of 7 batches** in nanoseconds per search.

The scenarios are defined as follows:

- **Best:** the first midpoint (1 comparison).
- **Average:** random present keys.
- **Worst:** absent keys, alternating below the minimum and above the maximum. This takes ⌊log₂ n⌋ + 1 comparisons.

## Tech stack

- Next.js 16 (App Router), with `output: "export"` producing a fully static site.
- React 19 and TypeScript (strict).
- CSS Modules.
- Vitest for unit tests.
- No runtime dependencies beyond Next/React. The chart is plain SVG.

## Getting started

Requires Node.js 20.9 or newer (developed on Node 24).

```bash
npm install
```

Next, prepare the patient data:

1. Download `healthcare_dataset.csv` from <https://www.kaggle.com/datasets/prasad22/healthcare-dataset>.
2. Place it at `data/raw/healthcare_dataset.csv`.
3. Run the following command. It writes `public/data/patients.json`, which holds 55,500 records in about 2.7 MB of column-oriented JSON. RM number = CSV row number and names are title-cased.

```bash
npm run prepare-data
```

Then start the development server:

```bash
npm run dev
```

Open <http://localhost:3000>.

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Development server |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Static export into `out/` |
| `npm run prepare-data` | CSV → `public/data/patients.json` |

## Deploying to Vercel

The site is static and needs no environment variables.

1. **Data file:** `data/raw/` and `public/data/patients.json` are git-ignored because the dataset licence has not been checked yet. After you confirm the Kaggle licence allows redistribution, remove the `/public/data/patients.json` line from `.gitignore` and commit the file. Without it, **Cari pasien** shows "Data pasien gagal dimuat."
2. Deploy with either of these:
   - **Vercel dashboard:** push the project to GitHub, then go to vercel.com → *Add New… → Project* → import the repository. Framework preset: **Next.js**. Keep the default build settings.
   - **Vercel CLI:**

     ```bash
     npm i -g vercel
     ```

     Then run this from the project folder:

     ```bash
     vercel --prod
     ```

## Project structure

```
src/
  app/                 pages (/, /cara-kerja, /ukur, /cari-pasien)
  components/          Shelf, CodeView, Segmented, LineChart, ResultTable, ...
  lib/search/          binarySearch (iterative + recursive), lowerBound, trace
  lib/bench/           sizes, keys, targets, measure, runBenchmark, csv, chart
  lib/data/            patient loading and RM helpers
  workers/             bench.worker.ts
scripts/prepare-data.mjs
tests/                 Vitest suites mirroring src/ and scripts/
```

## Data source

*Healthcare Dataset* by Kaggle user `prasad22` — <https://www.kaggle.com/datasets/prasad22/healthcare-dataset>. The site uses only name, age, gender, blood type and medical condition. Check the dataset page for its licence and how it was generated before citing it in the report.
