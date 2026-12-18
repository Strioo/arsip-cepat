# Arsip Cepat Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A static Next.js website that visualizes, measures and compares iterative vs recursive Binary Search on sorted patient records (Kaggle Healthcare Dataset).

**Architecture:** Fully static site (`output: "export"`) deployed to Vercel; all computation runs in the browser. Pure, unit-tested logic lives in `src/lib/` (search, trace, benchmark, data). Benchmarks run in a Web Worker. Pages are thin React client components over that logic. Visual reference is `mockup.html` (v3); copy, layout and tokens come from it.

**Tech Stack:** Next.js (App Router, latest via `create-next-app`), React, TypeScript (strict), CSS Modules + CSS variables, `next/font/google`, Vitest. No other runtime dependencies.

**Spec:** `docs/2026-12-15-arsip-cepat-design.md` (visual reference: `mockup.html`)

## Global Constraints

- UI copy in Indonesian, sentence case. No all-caps labels, no `·` separators, no `→` in buttons. Code, identifiers, commit messages in English.
- Tokens (from mockup): `--page #ffffff`, `--surface #f4f5f7`, `--line #e3e5e9`, `--text #16181d`, `--muted #6b7079`, `--faint #b4b8bf`, `--accent #007a63`, `--accent-ink #ffffff`, `--accent-wash #e3f3ef`, `--second #5b616b`. Accent only marks the current focus (opened folder, primary button, iterative series, key number in a result sentence). Recursive series uses `--second`.
- Fonts: Atkinson Hyperlegible Next (400/500/700/800) for text, Atkinson Hyperlegible Mono (400/600) for code, via `next/font/google`. Root font size 17px.
- One primary button per page; secondary detail behind `<details>` disclosures ("Lihat …").
- No runtime dependency beyond `next`, `react`, `react-dom`. Dev: TypeScript, ESLint (from create-next-app), Vitest.
- Benchmark constants: default sizes `[1, 10, 100, 1000, 10000, 100000, 1000000]`; custom n integer `1..5_000_000`; 256 targets per size; 2,000 warm-up calls; double reps until one batch ≥ 8 ms; median of 7 batches; result in ns per search.
- Midpoint is `Math.floor((low + high) / 2)` (or `>> 1`, equivalent for these ranges) in every search variant, so step counts match the report.
- Sorting, array construction and data loading are never inside a timed region.
- Commits: run a commit step only if the user has approved committing in this project; otherwise skip it.

## Review Focus

1. Custom n typed as `0`, `-5`, `2.5`, `abc`, `6000000`, or an n already in the list → rejected with a short Indonesian message, list unchanged. (Task 6, `parseCustomSize` tests)
2. "Usia yang dicari" left blank or non-numeric → step button disabled with a prompt, never a trace for `NaN`. (Task 3, `parseIntegerInput` tests)
3. Searching a target smaller than the minimum or larger than the maximum (the worst-case targets) → both versions return `-1` within `⌊log₂ n⌋ + 1` comparisons, recursive never overflows the stack. (Task 2 tests)
4. Patient search by RM typed as `RM-000123`, `rm-123`, `123`, or ` 123 ` → all resolve to 123; `RM-` alone → invalid message. (Task 7, `parseRmInput` tests)
5. `/data/patients.json` missing or fails to load → Cari pasien shows an error sentence with a retry button instead of an empty page. (Task 7, `loadPatients` tests)

---

## File Structure

```
scripts/prepare-data.mjs          CSV → public/data/patients.json (exports pure helpers for tests)
public/data/patients.json         generated; not hand-edited
src/app/layout.tsx                fonts, <SiteHeader/>, <main>
src/app/globals.css               tokens, base elements, .primary/.link/.seg/details
src/app/page.tsx                  Beranda
src/app/cara-kerja/page.tsx       Cara kerja
src/app/ukur/page.tsx             Ukur kecepatan
src/app/cari-pasien/page.tsx      Cari pasien
src/components/SiteHeader.tsx     nav with aria-current
src/components/Segmented.tsx      segmented toggle (aria-pressed)
src/components/HalvingDiagram.tsx
src/components/Shelf.tsx          15-folder shelf + low/mid/high marks
src/components/CodeView.tsx       code lines with highlighted line
src/components/LineChart.tsx      SVG chart, log-x axis
src/components/ResultTable.tsx
src/lib/input.ts                  parseIntegerInput
src/lib/search/binarySearch.ts    iterative, recursive, countComparisons
src/lib/search/lowerBound.ts      lowerBound (both versions), findRange
src/lib/search/trace.ts           buildTrace + code listings
src/lib/bench/sizes.ts            DEFAULT_SIZES, parseCustomSize
src/lib/bench/keys.ts             buildKeys
src/lib/bench/targets.ts          buildTargets
src/lib/bench/measure.ts          measureNsPerSearch
src/lib/bench/runBenchmark.ts     orchestrates one config → rows
src/lib/bench/csv.ts              resultsToCsv
src/lib/bench/chart.ts            toChartPoints (pure geometry)
src/workers/bench.worker.ts
src/lib/data/patients.ts          types, loadPatients, parseRmInput, indexes
tests/…                           mirrors src/lib and scripts
```

---

### Task 1: Project scaffold, tokens, layout, Beranda

**Files:**
- Create: project via `npx create-next-app@latest arsip-cepat --ts --eslint --app --src-dir --no-tailwind --import-alias "@/*" --use-npm`
- Modify: `next.config.ts`, `package.json`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx`
- Create: `vitest.config.ts`, `src/components/SiteHeader.tsx`, `src/components/SiteHeader.module.css`, `src/components/HalvingDiagram.tsx`, `src/components/HalvingDiagram.module.css`, `src/lib/halving.ts`, `tests/lib/halving.test.ts`

**Interfaces:**
- Produces: `halvingSteps(n: number): number[]` in `src/lib/halving.ts`; CSS classes `.primary`, `.plain`, `.link`, `.lbl`, `.lead`, `.muted`, `.small` and `details`/`summary` styling in `globals.css`; `<SiteHeader/>` with links `/`, `/cara-kerja`, `/ukur`, `/cari-pasien` labelled Beranda, Cara kerja, Ukur kecepatan, Cari pasien.

- [ ] **Step 1: Scaffold and configure.** Run the create-next-app command above. Set `output: "export"` in `next.config.ts`. Add dev dependency `vitest` and scripts `"test": "vitest run"`. `vitest.config.ts`: environment `node`, include `tests/**/*.test.ts`, alias `@` → `src`. Delete the starter page content and `page.module.css`.
- [ ] **Step 2: Write failing test** `tests/lib/halving.test.ts`:
  - `halvingSteps(55500)` has length 16, first `55500`, second `27750`, last `1`.
  - `halvingSteps(1)` equals `[1]`.
- [ ] **Step 3: Run** `npm test` → FAIL (module not found).
- [ ] **Step 4: Implement `halvingSteps`** (repeat `Math.floor(n / 2)` until 1, inclusive of both ends).
- [ ] **Step 5: Run** `npm test` → PASS.
- [ ] **Step 6: Layout and tokens.** Port tokens, base styles, header, buttons, `.seg`, `details` rules from `mockup.html` into `globals.css`; fonts via `next/font/google` exposed as CSS variables `--font`/`--mono`. `SiteHeader` is a client component using `usePathname()` to set `aria-current="page"`; wordmark "Arsip Cepat" hidden under 820px; header scrolls horizontally on mobile. Visible `:focus-visible` outline in accent; `prefers-reduced-motion` disables transitions.
- [ ] **Step 7: Beranda.** `page.tsx` reproduces the mockup home: h1 "Dari 55.500 map rekam medis, cukup 16 kali buka.", the lead paragraph, primary link-button "Lihat cara kerjanya" to `/cara-kerja`, and `<HalvingDiagram n={55500}/>` (bars width `max(r/n*100, 0.5)%`, label `"{r} map"` with `id-ID` formatting; first row muted, last row accent).
- [ ] **Step 8: Verify.** `npm run lint` and `npm run build` succeed; `out/index.html` exists. Open `npx serve out` (or `npm run dev`) and compare Beranda with the mockup at 1280px and 375px.
- [ ] **Step 9: Commit** `chore: scaffold Next.js app with design tokens and home page`

---

### Task 2: Binary search core

**Files:**
- Create: `src/lib/search/binarySearch.ts`, `tests/lib/search/binarySearch.test.ts`

**Interfaces:**
- Produces:
  - `binarySearchIterative(arr: readonly number[], target: number): number` — index or `-1`
  - `binarySearchRecursive(arr: readonly number[], target: number, low = 0, high = arr.length - 1): number`
  - `countComparisons(arr: readonly number[], target: number): number` — number of midpoints inspected (same for both versions)
  - `type SearchFn = (arr: readonly number[], target: number) => number`

- [ ] **Step 1: Write failing tests:**
  - empty array → both return `-1`, `countComparisons` returns `0`.
  - `[5]`: target 5 → `0`; target 4 and 6 → `-1`.
  - fixture `AGES = [18,21,24,29,33,37,41,45,48,52,56,61,67,73,80]`: target 52 → `9`; 30 → `-1`; `countComparisons(AGES, 52) === 3`.
  - property: for 200 seeded random sorted arrays (length 0–500, distinct values), for every element and for `min-1`, `max+1`, both versions return the same result, and a found index satisfies `arr[i] === target`.
  - duplicates `[1,2,2,2,3]`, target 2 → returned index `i` has `arr[i] === 2` for both versions.
  - worst case: for n in `[1, 10, 100, 1000, 10000, 100000, 1000000, 5000000]` with `arr[i] = 2*i`, targets `-1` and `2n` → result `-1`, `countComparisons ≤ Math.floor(Math.log2(n)) + 1`, recursive does not throw.
- [ ] **Step 2: Run** `npm test -- binarySearch` → FAIL.
- [ ] **Step 3: Implement** the three functions to mirror `CODE_LISTINGS` (Task 3) line for line, using the midpoint from Global Constraints.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: add iterative and recursive binary search`

---

### Task 3: Input parsing and step trace

**Files:**
- Create: `src/lib/input.ts`, `src/lib/search/trace.ts`, `tests/lib/input.test.ts`, `tests/lib/search/trace.test.ts`

**Interfaces:**
- Consumes: none (trace replays the same algorithm; tests cross-check with Task 2).
- Produces:
  - `parseIntegerInput(raw: string): number | null` — trims; accepts optional leading `-`; rejects blank, decimals, non-digits.
  - `type Version = "iterative" | "recursive"`
  - `CODE_LISTINGS: Record<Version, string[]>` — exactly the line arrays in `mockup.html` (`CODE.iter`, `CODE.rec`), using names `binarySearchIter`/`binarySearchRec` as shown.
  - `interface TraceFrame { low: number; high: number; mid: number | null; found: boolean; done: boolean; opened: number; codeLine: number; message: string; callStack: string[] }`
  - `buildTrace(arr: readonly number[], target: number, version: Version): TraceFrame[]` — one frame per opened folder, plus a final frame when the range empties.

- [ ] **Step 1: Write failing tests:**
  - `parseIntegerInput`: `"52"`→52, `" 7 "`→7, `"-3"`→-3, `""`→null, `"  "`→null, `"2.5"`→null, `"abc"`→null, `"1e3"`→null.
  - `buildTrace(AGES, 52, "iterative")`: 3 frames; mids `[7, 11, 9]`; last `found: true, done: true`; codeLines `[6, 7, 5]`; messages exactly:
    1. `"Map tengah berusia 45, terlalu muda. Separuh kiri dibuang."`
    2. `"Map tengah berusia 61, terlalu tua. Separuh kanan dibuang."`
    3. `"Ketemu. Map posisi 9 berusia 52."`
  - `buildTrace(AGES, 30, "iterative")`: last frame `mid: null, done: true, found: false, codeLine: 9`, message `"Rak habis. Tidak ada pasien berusia 30."`; `opened` of last frame equals `countComparisons(AGES, 30)`.
  - recursive: same mids as iterative for 52 and 30; `callStack` length grows by one per frame; first entry `"binarySearchRec(arr, 52, 0, 14)"`; found-line is 4, not-found line is 2; empty-range iterative line is 9.
  - for every target in `0..100`, `buildTrace` last frame `found` equals `binarySearchIterative(AGES, t) !== -1`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement.** Port `buildFrames` from `mockup.html` into `buildTrace`, typed, with `version` replacing `visMode`. Code lines: compare-and-go-right = 6, go-left = 7 (both versions), found = 5 iterative / 4 recursive, empty = 9 iterative / 2 recursive.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: add step trace and integer input parsing`

---

### Task 4: Cara kerja page

**Files:**
- Create: `src/app/cara-kerja/page.tsx`, `src/app/cara-kerja/page.module.css`, `src/components/Segmented.tsx`, `src/components/Shelf.tsx`, `src/components/Shelf.module.css`, `src/components/CodeView.tsx`, `src/components/CodeView.module.css`

**Interfaces:**
- Consumes: `parseIntegerInput`, `buildTrace`, `CODE_LISTINGS`, `TraceFrame`, `Version` (Task 3).
- Produces:
  - `<Segmented<T extends string> label: string; options: {value: T; label: string}[]; value: T; onChange(v: T): void />` (renders `role="group"`, buttons with `aria-pressed`; reused in Tasks 6–7)
  - `<Shelf values: readonly number[]; frame: TraceFrame | null />`
  - `<CodeView lines: string[]; activeLine: number | null />`

- [ ] **Step 1: Build components** matching the mockup: shelf of 15 folders (out-of-range opacity .28 and shorter, mid/found in accent and taller, found gets `--accent-wash` ring), index row with `low`/`mid`/`high` labels shown only while a frame has a `mid`; code lines numbered with the active line on `--accent-wash` plus left accent bar.
- [ ] **Step 2: Page state:** `version` (default `"iterative"`), `rawTarget` (default `"52"`), `step` index (−1 = not started). Frames are derived with `useMemo` from `(parseIntegerInput(rawTarget), version)`; changing either resets `step` to −1.
- [ ] **Step 3: Copy and behaviour** from the mockup:
  - title "Cara kerja", lead "Lima belas map pasien, urut berdasarkan usia.";
  - controls: "Usia yang dicari" input, Versi segmented, primary "Langkah berikutnya", link "Ulangi";
  - narration (`aria-live="polite"`) defaults to "Tekan Langkah berikutnya untuk membuka map di tengah rak.";
  - count line "Map dibuka: {opened} dari paling banyak {⌊log₂ 15⌋+1}";
  - primary disabled when the trace is done;
  - if `parseIntegerInput` returns null: primary disabled, narration "Isi usia dengan bilangan bulat.";
  - disclosure "Lihat kode dan memori" containing CodeView plus memory title "Memori: O(1)" / "Memori: O(log n)", the matching mockup sentence, and the call stack (recursive only, newest on top in accent wash).
- [ ] **Step 4: Verify** in the browser at 1280px and 375px (shelf scrolls horizontally inside its wrapper, page itself does not): target 52 reaches "Ketemu" in 3 clicks; blank target disables the button; switching version mid-trace resets. `npm run lint && npm run build` pass.
- [ ] **Step 5: Commit** `feat: add Cara kerja visualization page`

---

### Task 5: Lower bound and range search

**Files:**
- Create: `src/lib/search/lowerBound.ts`, `tests/lib/search/lowerBound.test.ts`

**Interfaces:**
- Produces:
  - `lowerBoundIterative(arr: readonly number[], target: number, counter: { count: number }): number` — first index with `arr[i] >= target` (`arr.length` if none); increments `counter.count` once per midpoint
  - `lowerBoundRecursive(arr: readonly number[], target: number, counter: { count: number }, low = 0, high = arr.length): number`
  - `findRange(arr: readonly number[], target: number, version: Version): { start: number; end: number; comparisons: number }` — `[start, end)` via `lowerBound(target)` and `lowerBound(target + 1)`; keys are integers.

- [ ] **Step 1: Write failing tests:**
  - `[1,2,2,2,3]`: `findRange(…, 2, v)` → `{start: 1, end: 4}` for both versions; target 0 → `{0,0}`; target 9 → `{5,5}`.
  - empty array → `{0,0}`, comparisons 0.
  - property: 200 seeded random sorted arrays with duplicates; for each target in `min-1..max+1`, both versions give equal `start`, `end`, `comparisons`, and `end - start` equals the filter count.
  - comparisons for length 55,500 ≤ `2 * (Math.floor(Math.log2(55500)) + 1)`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** (same as `lowerIter`/`lowerRec` in the mockup, typed).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Commit** `feat: add lower bound range search`

---

### Task 6: Benchmark engine and Ukur kecepatan page

**Files:**
- Create: `src/lib/bench/sizes.ts`, `keys.ts`, `targets.ts`, `measure.ts`, `runBenchmark.ts`, `csv.ts`, `chart.ts`; `src/workers/bench.worker.ts`; `src/components/LineChart.tsx` (+ `.module.css`), `src/components/ResultTable.tsx`; `src/app/ukur/page.tsx` (+ `.module.css`); tests `tests/lib/bench/{sizes,keys,targets,measure,runBenchmark,csv,chart}.test.ts`

**Interfaces:**
- Consumes: `binarySearchIterative`, `binarySearchRecursive`, `countComparisons`, `SearchFn` (Task 2); `<Segmented>` (Task 4).
- Produces:
  - `DEFAULT_SIZES: readonly number[]`, `MAX_CUSTOM_SIZE = 5_000_000`
  - `parseCustomSize(raw: string, existing: readonly number[]): { ok: true; n: number } | { ok: false; message: string }`
  - `buildKeys(n: number, datasetKeys: readonly number[]): number[]` — first `min(n, datasetKeys.length)` dataset keys (ascending), then continues with step `datasetKeys.length >= 2 ? last - secondLast : 1`; with empty `datasetKeys` returns `[1..n]`.
  - `type Scenario = "best" | "average" | "worst"`
  - `buildTargets(keys: readonly number[], scenario: Scenario, count = 256, random: () => number = Math.random): number[]` — best: `keys[(n-1) >> 1]` repeated; worst: alternate `keys[0] - 1` and `keys[n-1] + 1`; average: `keys[Math.floor(random() * n)]`.
  - `measureNsPerSearch(fn: SearchFn, keys: readonly number[], targets: readonly number[], now: () => number = () => performance.now()): number`
  - `interface BenchConfig { versions: "both" | Version; scenario: Scenario; sizes: number[] }`
  - `interface BenchRow { n: number; log2n: number; steps: number; iterativeNs: number | null; recursiveNs: number | null }`
  - `runBenchmark(config: BenchConfig, datasetKeys: readonly number[], onRow: (row: BenchRow, done: number, total: number) => void, now?: () => number): BenchRow[]` — sizes deduplicated and ascending; `steps` = rounded mean of `countComparisons` over the first 64 targets.
  - `resultsToCsv(rows: readonly BenchRow[]): string` — header `n,log2_n,steps,iterative_ns,recursive_ns,ratio`, `.` decimal separator, 3 decimals, empty cell for null.
  - `toChartPoints(rows: readonly BenchRow[], metric: "time" | "steps", width: number, height: number, pad: {left: number; right: number; top: number; bottom: number}): { series: {key: "iterative" | "recursive" | "steps"; points: {x: number; y: number}[]}[]; yMax: number; xTicks: {x: number; label: string}[] }` — x = `log10(n)` scaled from `min(0, …)` to `max(1, …)`; `yMax` = 1.12 × max value.
  - Worker messages: in `{ type: "run"; config: BenchConfig; datasetKeys: number[] }`; out `{ type: "row"; row: BenchRow; done: number; total: number } | { type: "done" } | { type: "error"; message: string }`.

- [ ] **Step 1: Write failing tests:**
  - `parseCustomSize`: `"25000"`→ok 25000; `"0"`, `"-5"`, `"2.5"`, `"abc"`, `""`, `"6000000"` → not ok with message `"Isi n bilangan bulat dari 1 sampai 5.000.000."`; `"100"` with existing containing 100 → not ok, message `"Ukuran 100 sudah ada di daftar."`.
  - `buildKeys(5, [10, 20, 30])` → `[10,20,30,40,50]`; `buildKeys(2, [10,20,30])` → `[10,20]`; `buildKeys(3, [])` → `[1,2,3]`; output strictly ascending for n = 100,000 from a 55,500-length dataset.
  - `buildTargets`: best on `[1..9]` all `5`; worst on `[10,20,30]` = `[9,31,9,31,…]` with length 256; average with `random = () => 0.5` on `[1..10]` all `6`.
  - `measureNsPerSearch` with fake `now` advancing 0.001 ms per call to `fn` (spy fn increments the clock): returns the median of 7 batch values, never measures a batch shorter than 8 ms, calls `fn` 2,000 times before the first `now()`.
  - `runBenchmark` with sizes `[100, 10, 10]`, versions `"iterative"`: returns rows for `[10, 100]` in that order, `recursiveNs` null, `onRow` called twice with `done` 1 and 2; worst-case `steps` for n=1000 equals 10.
  - `resultsToCsv` for one row `{n:1000, log2n:9.9657…, steps:10, iterativeNs:16.2, recursiveNs:52}` → second line `1000,9.966,10,16.200,52.000,3.210`.
  - `toChartPoints`: two rows n=1 and n=1000 with width 600 → x of n=1 is `pad.left`, x of n=1000 is `600 - pad.right`; xTicks labels `10⁰ 10¹ 10² 10³`; metric `"steps"` yields one series `"steps"`.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** the pure functions. `measureNsPerSearch` follows the Global Constraints algorithm (reps starts at 1,000; result `dt * 1e6 / reps`; accumulate return values into a sink stored on `globalThis` so the loop is not optimized away).
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Worker and page.**
  - Worker: `new Worker(new URL("../../workers/bench.worker.ts", import.meta.url))`. `datasetKeys` = `byRm.keys` if patient data was already loaded in this session, else `[]`; because `rm` is `1..N`, both give identical keys, so never block the benchmark on data. Terminate the worker on unmount.
  - Page copy and layout from the mockup:
    - title "Ukur kecepatan", lead "Pilih versi dan posisi data, lalu ukur.";
    - Versi segmented (Keduanya/Iteratif/Rekursif), select "Posisi data yang dicari" (Tidak ada di data (terburuk) / Acak (rata-rata) / Tepat di tengah (terbaik));
    - primary "Mulai mengukur" → "Mengukur…" (disabled) → "Ukur ulang";
    - disclosure "Jumlah data: {k} ukuran, dari {min} sampai {max}" containing checkboxes and the custom input with "Tambah"; show `parseCustomSize` messages under the input;
    - progress bar.
  - Summary sentence:
    - both versions: "Rekursif rata-rata **{mean ratio}× lebih lambat**, tetapi keduanya tumbuh sebanding log n.";
    - one version: "Untuk {n} data, satu pencarian butuh **{ns} ns** dan {steps} langkah.".
  - Grafik/Tabel segmented plus Waktu/Langkah segmented (hidden for Tabel); the chart caption from the mockup; empty state "Hasil pengukuran akan muncul di sini."; link "Unduh CSV" (Blob download `hasil-benchmark.csv`) after a run; worker `error` → summary "Pengukuran gagal: {message}. Coba kurangi jumlah data." and the button re-enabled.
- [ ] **Step 6: LineChart/ResultTable.**
  - LineChart: SVG with `viewBox` from measured width (ResizeObserver), 340px tall, 4 horizontal gridlines, top y label suffixed " ns" for time, end-of-line labels "Iteratif" (accent) / "Rekursif" (`--second`), `role="img"` with an `aria-label` summarizing the series.
  - ResultTable columns: Jumlah data (n), log₂ n, Langkah, Iteratif (ns) (accent, bold), Rekursif (ns), Selisih; `id-ID` number formatting.
- [ ] **Step 7: Verify** in the browser: a default worst-case run completes, the page stays responsive during the run, steps column reads 1, 4, 7, 10, 14, 17, 20, the iterative line is below the recursive line, CSV opens in a spreadsheet, a custom n of 25,000 slots into order, invalid custom input shows its message. `npm test && npm run lint && npm run build` pass.
- [ ] **Step 8: Commit** `feat: add benchmark worker and Ukur kecepatan page`

---

### Task 7: Patient data pipeline and Cari pasien page

**Files:**
- Create: `scripts/prepare-data.mjs`, `tests/scripts/prepare-data.test.ts`, `tests/fixtures/healthcare-sample.csv` (8 rows copied from the real CSV header format, including one quoted field containing a comma), `src/lib/data/patients.ts`, `tests/lib/data/patients.test.ts`, `src/app/cari-pasien/page.tsx` (+ `.module.css`)
- Modify: `package.json` (script `"prepare-data": "node scripts/prepare-data.mjs"`), `.gitignore` (add `data/raw/`)

**Interfaces:**
- Consumes: `findRange`, `Version` (Tasks 3, 5); `<Segmented>` (Task 4).
- Produces:
  - `scripts/prepare-data.mjs` exports `parseCsv(text: string): string[][]` (RFC 4180 quotes, CRLF/LF) and `toPatientColumns(rows: string[][]): PatientColumns`; when run, reads `data/raw/healthcare_dataset.csv`, writes `public/data/patients.json`.
  - `interface PatientColumns { rm: number[]; name: string[]; age: number[]; gender: string[]; condition: string[]; bloodType: string[] }` — `rm[i] = i + 1` (row order of the CSV), names title-cased (`"bobby JacksOn"` → `"Bobby Jackson"`), column-oriented to keep the file small.
  - `loadPatients(fetchFn: typeof fetch = fetch): Promise<PatientIndex>` — fetches `/data/patients.json`; rejects with `Error("Data pasien gagal dimuat.")` on a non-OK response or invalid JSON.
  - `interface PatientIndex { columns: PatientColumns; byAge: { keys: number[]; rows: number[] }; byRm: { keys: number[]; rows: number[] } }` — `byAge` sorted by `(age, rm)`; built once after load, outside any timing.
  - `parseRmInput(raw: string): number | null` — accepts optional case-insensitive `RM-` prefix, surrounding spaces, leading zeros.
  - `formatRm(rm: number): string` → `"RM-000123"` (6 digits).

- [ ] **Step 1: Write failing tests:**
  - `parseCsv` on the fixture: 9 rows (header + 8), the quoted hospital field kept intact with its comma.
  - `toPatientColumns`: `rm` = `[1..8]`, ages are numbers, name title-casing as above, output keys exactly the six above.
  - `parseRmInput`: `"RM-000123"`, `"rm-123"`, `"123"`, `" 123 "` → 123; `"RM-"`, `""`, `"12a"`, `"-5"` → null. `formatRm(123)` → `"RM-000123"`.
  - `loadPatients` with a fake fetch returning `{ ok: false }` → rejects with `"Data pasien gagal dimuat."`; with valid columns → `byAge.keys` ascending, and ties ordered by rm.
- [ ] **Step 2: Run** → FAIL.
- [ ] **Step 3: Implement** script and `patients.ts`.
- [ ] **Step 4: Run** → PASS.
- [ ] **Step 5: Generate data.** The user downloads the CSV from kaggle.com/datasets/prasad22/healthcare-dataset into `data/raw/healthcare_dataset.csv`. Run `npm run prepare-data`. Expected: prints the row count (about 55,500) and the output size; `public/data/patients.json` exists. If the user has not checked the dataset license yet, add `public/data/patients.json` to `.gitignore` and tell them.
- [ ] **Step 6: Page.**
  - Copy from the mockup: title "Cari pasien", lead "Temukan semua pasien dengan usia atau nomor rekam medis tertentu.".
  - Controls: Cari berdasarkan segmented (Usia/Nomor RM, label switches to "Usia"/"Nomor RM"), Versi segmented (Iteratif/Rekursif), primary "Cari".
  - Result:
    - verdict "**{k} pasien** berusia {t} tahun, ditemukan dengan membuka {comparisons} map." (RM variant: "dengan nomor {formatRm}");
    - two-bar comparison vs "Satu per satu {N} map";
    - disclosure "Lihat daftar pasien" with table Nomor RM / Nama / Usia / Kondisi / Golongan darah, 8 rows, then link "Tampilkan semua {k} pasien".
  - States:
    - loading: "Memuat data pasien…";
    - load error: the error sentence plus a "Coba lagi" button;
    - invalid input: "Isi usia dengan bilangan bulat." / "Isi nomor RM, misalnya RM-000123.";
    - none found: "Tidak ada pasien {…}.".
- [ ] **Step 7: Verify** in the browser with the real data: age 45 returns the same count as `columns.age.filter(a => a === 45).length` (check in the console), iterative and recursive give the same verdict, `RM-000001` returns 1 patient, renaming the JSON temporarily shows the error state. `npm test && npm run lint && npm run build` pass.
- [ ] **Step 8: Commit** `feat: add patient data pipeline and Cari pasien page`

---

### Task 8: Final verification and deploy readiness

**Files:**
- Modify: `README.md` (setup, `prepare-data`, test/build commands, Vercel deploy steps, data note), any file touched by fixes found here.

- [ ] **Step 1: Run** `npm test && npm run lint && npm run build`. Expected: all pass, `out/` contains `index.html`, `cara-kerja/index.html`, `ukur/index.html`, `cari-pasien/index.html`, `data/patients.json`.
- [ ] **Step 2: Browser pass** at 375px and 1280px on all four pages:
  - no horizontal page overflow (`document.documentElement.scrollWidth === clientWidth`);
  - keyboard-only navigation reaches every control with a visible focus ring;
  - no console errors.
- [ ] **Step 3: Rubric check** against the spec's five required features, and confirm the three scenarios produce visibly different step counts.
- [ ] **Step 4: README.** Write it in English, with a short Indonesian summary at the top. Deploying is done by the user: `vercel` CLI or "Import Project" on vercel.com, framework preset Next.js, no env vars.
- [ ] **Step 5: Commit** `docs: add README and finalize`
