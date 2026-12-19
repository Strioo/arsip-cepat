"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { LineChart } from "@/components/LineChart";
import { ResultTable } from "@/components/ResultTable";
import { Segmented } from "@/components/Segmented";
import type { ChartMetric } from "@/lib/bench/chart";
import { resultsToCsv } from "@/lib/bench/csv";
import type { BenchRequest, BenchResponse } from "@/lib/bench/messages";
import type { BenchConfig, BenchRow } from "@/lib/bench/runBenchmark";
import { DEFAULT_SIZES, parseCustomSize } from "@/lib/bench/sizes";
import type { Scenario } from "@/lib/bench/targets";
import styles from "./page.module.css";

type Versions = BenchConfig["versions"];
type Status = "idle" | "running" | "done";

const VERSIONS = [
  { value: "both", label: "Keduanya" },
  { value: "iterative", label: "Iteratif" },
  { value: "recursive", label: "Rekursif" },
] as const;
const VIEWS = [
  { value: "chart", label: "Grafik" },
  { value: "table", label: "Tabel" },
] as const;
const METRICS = [
  { value: "time", label: "Waktu" },
  { value: "steps", label: "Langkah" },
] as const;

const integer = new Intl.NumberFormat("id-ID");
const oneDecimal = new Intl.NumberFormat("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function summarize(rows: readonly BenchRow[], versions: Versions) {
  if (versions === "both") {
    const ratios = rows.flatMap((r) =>
      r.iterativeNs !== null && r.recursiveNs !== null ? [r.recursiveNs / r.iterativeNs] : [],
    );
    const ratio = ratios.reduce((sum, x) => sum + x, 0) / ratios.length;
    return (
      <>
        Rekursif rata-rata <strong>{oneDecimal.format(ratio)}× lebih lambat</strong>, tetapi keduanya
        tumbuh sebanding log n.
      </>
    );
  }
  const last = rows[rows.length - 1];
  const value = (versions === "iterative" ? last.iterativeNs : last.recursiveNs) ?? 0;
  return (
    <>
      Untuk {integer.format(last.n)} data, satu pencarian butuh{" "}
      <strong>{oneDecimal.format(value)} ns</strong> dan {last.steps} langkah.
    </>
  );
}

export default function MeasurePage() {
  const [versions, setVersions] = useState<Versions>("both");
  const [scenario, setScenario] = useState<Scenario>("worst");
  const [sizes, setSizes] = useState<number[]>([...DEFAULT_SIZES]);
  const [selected, setSelected] = useState<Set<number>>(() => new Set(DEFAULT_SIZES));
  const [customRaw, setCustomRaw] = useState("");
  const [customMessage, setCustomMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [rows, setRows] = useState<BenchRow[]>([]);
  const [progress, setProgress] = useState(0);
  const [runVersions, setRunVersions] = useState<Versions>("both");
  const [error, setError] = useState("");
  const [view, setView] = useState<"chart" | "table">("chart");
  const [metric, setMetric] = useState<ChartMetric>("time");
  const workerRef = useRef<Worker | null>(null);

  useEffect(() => () => workerRef.current?.terminate(), []);

  const chosen = sizes.filter((n) => selected.has(n));

  function toggleSize(n: number, on: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(n);
      else next.delete(n);
      return next;
    });
  }

  function addSize() {
    const result = parseCustomSize(customRaw, sizes);
    if (!result.ok) {
      setCustomMessage(result.message);
      return;
    }
    setSizes((prev) => [...prev, result.n].sort((a, b) => a - b));
    toggleSize(result.n, true);
    setCustomRaw("");
    setCustomMessage("");
  }

  function run() {
    if (chosen.length === 0) {
      setError("Pilih minimal satu jumlah data.");
      return;
    }
    workerRef.current?.terminate();
    const worker = new Worker(new URL("../../workers/bench.worker.ts", import.meta.url));
    workerRef.current = worker;
    setStatus("running");
    setRows([]);
    setProgress(0);
    setError("");
    setRunVersions(versions);

    worker.onmessage = (event: MessageEvent<BenchResponse>) => {
      const message = event.data;
      if (message.type === "row") {
        setRows((prev) => [...prev, message.row]);
        setProgress(message.done / message.total);
      } else {
        if (message.type === "error") setError(`Pengukuran gagal: ${message.message}. Coba kurangi jumlah data.`);
        setStatus("done");
        worker.terminate();
        workerRef.current = null;
      }
    };
    worker.onerror = () => {
      setError("Pengukuran gagal. Coba kurangi jumlah data.");
      setStatus("done");
      worker.terminate();
      workerRef.current = null;
    };

    // `rm` numbers run 1..N, so an empty dataset list yields the very same keys (see buildKeys).
    const request: BenchRequest = { type: "run", config: { versions, scenario, sizes: chosen }, datasetKeys: [] };
    worker.postMessage(request);
  }

  function downloadCsv() {
    const url = URL.createObjectURL(new Blob([resultsToCsv(rows)], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "hasil-benchmark.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  const running = status === "running";
  let summary: ReactNode = null;
  if (error) summary = error;
  else if (running) summary = `Mengukur ${rows.length + 1} dari ${chosen.length} ukuran…`;
  else if (status === "done" && rows.length) summary = summarize(rows, runVersions);

  return (
    <>
      <h1>Ukur kecepatan</h1>
      <p className="lead">Pilih versi dan posisi data, lalu ukur.</p>

      <div className="controls">
        <div>
          <span className="lbl">Versi</span>
          <Segmented label="Versi" options={VERSIONS} value={versions} onChange={setVersions} />
        </div>
        <div>
          <label className="lbl" htmlFor="scenario">
            Posisi data yang dicari
          </label>
          <select id="scenario" value={scenario} onChange={(e) => setScenario(e.target.value as Scenario)}>
            <option value="worst">Tidak ada di data (terburuk)</option>
            <option value="average">Acak (rata-rata)</option>
            <option value="best">Tepat di tengah (terbaik)</option>
          </select>
        </div>
        <button type="button" className="primary" onClick={run} disabled={running}>
          {running ? "Mengukur…" : status === "done" ? "Ukur ulang" : "Mulai mengukur"}
        </button>
      </div>

      <details>
        <summary>
          <span>
            Jumlah data:{" "}
            {chosen.length
              ? `${chosen.length} ukuran, dari ${integer.format(chosen[0])} sampai ${integer.format(chosen[chosen.length - 1])}`
              : "belum dipilih"}
          </span>
        </summary>
        <div className={styles.sizes}>
          {sizes.map((n) => (
            <label key={n}>
              <input type="checkbox" checked={selected.has(n)} onChange={(e) => toggleSize(n, e.target.checked)} />
              {integer.format(n)}
            </label>
          ))}
        </div>
        <div className={styles.add}>
          <input
            type="text"
            inputMode="numeric"
            placeholder="n lain"
            aria-label="Tambah ukuran n"
            aria-describedby="custom-message"
            value={customRaw}
            onChange={(e) => setCustomRaw(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") addSize();
            }}
          />
          <button type="button" className="plain" onClick={addSize}>
            Tambah
          </button>
        </div>
        <p id="custom-message" className={`small ${styles.message}`} aria-live="polite">
          {customMessage}
        </p>
      </details>

      <div className={styles.meter} aria-hidden="true">
        <div style={{ width: `${progress * 100}%` }} />
      </div>

      <p className={styles.summary} aria-live="polite">
        {summary}
      </p>

      {rows.length > 0 ? (
        <>
          <div className={styles.switches}>
            <Segmented label="Tampilan hasil" options={VIEWS} value={view} onChange={setView} />
            {view === "chart" ? (
              <Segmented label="Satuan grafik" options={METRICS} value={metric} onChange={setMetric} />
            ) : (
              !running && (
                <button type="button" className="link" onClick={downloadCsv}>
                  Unduh CSV
                </button>
              )
            )}
          </div>
          {view === "chart" ? (
            <>
              <LineChart rows={rows} metric={metric} />
              <p className="small muted">
                Sumbu mendatar berskala logaritmik, jadi garis lurus berarti tumbuh sebanding log n.
              </p>
            </>
          ) : (
            <ResultTable rows={rows} />
          )}
        </>
      ) : (
        !running && <p className="empty">Hasil pengukuran akan muncul di sini.</p>
      )}
    </>
  );
}
