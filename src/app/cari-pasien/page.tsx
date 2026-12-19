"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Segmented } from "@/components/Segmented";
import { formatRm, loadPatients, parseRmInput, type PatientIndex } from "@/lib/data/patients";
import { parseIntegerInput } from "@/lib/input";
import { findRange } from "@/lib/search/lowerBound";
import type { Version } from "@/lib/search/trace";
import styles from "./page.module.css";

type Key = "age" | "rm";

const KEYS = [
  { value: "age", label: "Usia" },
  { value: "rm", label: "Nomor RM" },
] as const;
const VERSIONS = [
  { value: "iterative", label: "Iteratif" },
  { value: "recursive", label: "Rekursif" },
] as const;
const PREVIEW_ROWS = 8;
const DEFAULT_INPUT: Record<Key, string> = { age: "45", rm: "RM-000123" };
const INVALID: Record<Key, string> = {
  age: "Isi usia dengan bilangan bulat.",
  rm: "Isi nomor RM, misalnya RM-000123.",
};
const integer = new Intl.NumberFormat("id-ID");

type Result =
  | { kind: "invalid"; message: string }
  | { kind: "found"; key: Key; target: number; start: number; end: number; comparisons: number };

type Load = { status: "loading" } | { status: "error"; message: string } | { status: "ready"; index: PatientIndex };

export default function PatientSearchPage() {
  const [load, setLoad] = useState<Load>({ status: "loading" });
  const [key, setKey] = useState<Key>("age");
  const [version, setVersion] = useState<Version>("iterative");
  const [raw, setRaw] = useState(DEFAULT_INPUT.age);
  const [result, setResult] = useState<Result | null>(null);
  const [showAll, setShowAll] = useState(false);

  const fetchPatients = useCallback(
    () =>
      loadPatients().then(
        (index) => setLoad({ status: "ready", index }),
        (error: unknown) =>
          setLoad({ status: "error", message: error instanceof Error ? error.message : "Data pasien gagal dimuat." }),
      ),
    [],
  );

  useEffect(() => {
    fetchPatients();
  }, [fetchPatients]);

  function retry() {
    setLoad({ status: "loading" });
    fetchPatients();
  }

  function changeKey(next: Key) {
    setKey(next);
    setRaw(DEFAULT_INPUT[next]);
    setResult(null);
  }

  function search(event: FormEvent) {
    event.preventDefault();
    if (load.status !== "ready") return;
    const target = key === "age" ? parseIntegerInput(raw) : parseRmInput(raw);
    if (target === null) {
      setResult({ kind: "invalid", message: INVALID[key] });
      return;
    }
    const sorted = key === "age" ? load.index.byAge : load.index.byRm;
    setResult({ kind: "found", key, target, ...findRange(sorted.keys, target, version) });
    setShowAll(false);
  }

  return (
    <>
      <h1>Cari pasien</h1>
      <p className="lead">Temukan semua pasien dengan usia atau nomor rekam medis tertentu.</p>

      <form className="controls" onSubmit={search}>
        <div>
          <span className="lbl">Cari berdasarkan</span>
          <Segmented label="Cari berdasarkan" options={KEYS} value={key} onChange={changeKey} />
        </div>
        <div>
          <label className="lbl" htmlFor="query">
            {key === "age" ? "Usia" : "Nomor RM"}
          </label>
          <input
            id="query"
            type="text"
            inputMode={key === "age" ? "numeric" : "text"}
            autoComplete="off"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            className={styles.query}
          />
        </div>
        <div>
          <span className="lbl">Versi</span>
          <Segmented label="Versi" options={VERSIONS} value={version} onChange={setVersion} />
        </div>
        <button type="submit" className="primary" disabled={load.status !== "ready"}>
          Cari
        </button>
      </form>

      <div aria-live="polite">
        {load.status === "loading" && <p className="empty">Memuat data pasien…</p>}
        {load.status === "error" && (
          <div className={styles.error}>
            <p>{load.message}</p>
            <button type="button" className="plain" onClick={retry}>
              Coba lagi
            </button>
          </div>
        )}
        {load.status === "ready" && result?.kind === "invalid" && <p className={styles.verdict}>{result.message}</p>}
        {load.status === "ready" && result?.kind === "found" && (
          <Found index={load.index} result={result} showAll={showAll} onShowAll={() => setShowAll(true)} />
        )}
        {load.status === "ready" && result === null && (
          <p className="empty">
            {integer.format(load.index.columns.rm.length)} rekam medis siap dicari.
          </p>
        )}
      </div>
    </>
  );
}

function Found({
  index,
  result,
  showAll,
  onShowAll,
}: {
  index: PatientIndex;
  result: Extract<Result, { kind: "found" }>;
  showAll: boolean;
  onShowAll: () => void;
}) {
  const { columns } = index;
  const sorted = result.key === "age" ? index.byAge : index.byRm;
  const total = columns.rm.length;
  const count = result.end - result.start;
  const what =
    result.key === "age" ? `berusia ${integer.format(result.target)} tahun` : `dengan nomor ${formatRm(result.target)}`;

  if (count === 0) {
    return (
      <>
        <p className={styles.verdict}>Tidak ada pasien {what}.</p>
        <p className="muted">
          {result.key === "age"
            ? `Usia di data ini berkisar ${index.byAge.keys[0]} sampai ${index.byAge.keys[total - 1]} tahun.`
            : `Nomor RM di data ini dari ${formatRm(1)} sampai ${formatRm(total)}.`}
        </p>
      </>
    );
  }

  const shown = sorted.rows.slice(result.start, showAll ? result.end : result.start + PREVIEW_ROWS);

  return (
    <>
      <p className={styles.verdict}>
        <strong>{integer.format(count)} pasien</strong> {what}, ditemukan dengan membuka {result.comparisons} map.
      </p>
      <div className={styles.versus}>
        <span>Binary search</span>
        <span className={`${styles.bar} ${styles.accent}`} style={{ width: `${Math.max((result.comparisons / total) * 100, 0.8)}%` }} />
        <span className="num">{result.comparisons} map</span>
        <span className="muted">Satu per satu</span>
        <span className={styles.bar} style={{ width: "100%" }} />
        <span className="num muted">{integer.format(total)} map</span>
      </div>

      <details open={showAll || undefined}>
        <summary>
          <span>Lihat daftar pasien</span>
        </summary>
        <div className="scroll">
          <table className={styles.table}>
            <thead>
              <tr>
                <th scope="col">Nomor RM</th>
                <th scope="col">Nama</th>
                <th scope="col">Usia</th>
                <th scope="col">Kondisi</th>
                <th scope="col">Golongan darah</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((row) => (
                <tr key={columns.rm[row]}>
                  <td>{formatRm(columns.rm[row])}</td>
                  <td>{columns.name[row]}</td>
                  <td>{columns.age[row]}</td>
                  <td>{columns.condition[row]}</td>
                  <td>{columns.bloodType[row]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!showAll && count > PREVIEW_ROWS && (
          <p>
            <button type="button" className="link" onClick={onShowAll}>
              Tampilkan semua {integer.format(count)} pasien
            </button>
          </p>
        )}
      </details>
    </>
  );
}
