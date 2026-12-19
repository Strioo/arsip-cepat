"use client";

import { useMemo, useState } from "react";
import { CodeView } from "@/components/CodeView";
import { Segmented } from "@/components/Segmented";
import { Shelf } from "@/components/Shelf";
import { parseIntegerInput } from "@/lib/input";
import { buildTrace, CODE_LISTINGS, type Version } from "@/lib/search/trace";
import styles from "./page.module.css";

const AGES = [18, 21, 24, 29, 33, 37, 41, 45, 48, 52, 56, 61, 67, 73, 80];
const MAX_OPENED = Math.floor(Math.log2(AGES.length)) + 1;
const VERSIONS = [
  { value: "iterative", label: "Iteratif" },
  { value: "recursive", label: "Rekursif" },
] as const;

export default function HowItWorksPage() {
  const [version, setVersion] = useState<Version>("iterative");
  const [rawTarget, setRawTarget] = useState("52");
  const [step, setStep] = useState(-1);

  const target = parseIntegerInput(rawTarget);
  const frames = useMemo(
    () => (target === null ? [] : buildTrace(AGES, target, version)),
    [target, version],
  );
  const frame = step >= 0 ? frames[step] : null;
  const recursive = version === "recursive";

  const narration =
    target === null
      ? "Isi usia dengan bilangan bulat."
      : (frame?.message ?? "Tekan Langkah berikutnya untuk membuka map di tengah rak.");

  return (
    <>
      <h1>Cara kerja</h1>
      <p className="lead">Lima belas map pasien, urut berdasarkan usia.</p>

      <div className="controls">
        <div>
          <label className="lbl" htmlFor="target">
            Usia yang dicari
          </label>
          <input
            id="target"
            type="number"
            inputMode="numeric"
            className={styles.target}
            value={rawTarget}
            onChange={(e) => {
              setRawTarget(e.target.value);
              setStep(-1);
            }}
          />
        </div>
        <div>
          <span className="lbl">Versi</span>
          <Segmented
            label="Versi"
            options={VERSIONS}
            value={version}
            onChange={(v) => {
              setVersion(v);
              setStep(-1);
            }}
          />
        </div>
        <button
          type="button"
          className="primary"
          disabled={target === null || frame?.done === true}
          onClick={() => setStep((s) => Math.min(s + 1, frames.length - 1))}
        >
          Langkah berikutnya
        </button>
        <button type="button" className={`link ${styles.reset}`} onClick={() => setStep(-1)}>
          Ulangi
        </button>
      </div>

      <Shelf values={AGES} frame={frame} />

      <p className={styles.narration} aria-live="polite">
        {narration}
      </p>
      <p className="small muted">
        {frame ? `Map dibuka: ${frame.opened} dari paling banyak ${MAX_OPENED}` : " "}
      </p>

      <details>
        <summary>Lihat kode dan memori</summary>
        <div className={styles.detail}>
          <CodeView lines={CODE_LISTINGS[version]} activeLine={frame?.codeLine ?? null} />
          <div>
            <h2>{recursive ? "Memori: O(log n)" : "Memori: O(1)"}</h2>
            <p className="small muted">
              {recursive
                ? "Setiap belahan menambah satu pemanggilan fungsi di tumpukan."
                : "Hanya variabel low, high, dan mid, berapa pun jumlah mapnya."}
            </p>
            {recursive && (
              <ol className={styles.stack} aria-label="Tumpukan pemanggilan">
                {(frame?.callStack ?? []).map((call, i, all) => (
                  <li key={i} className={i === all.length - 1 ? styles.top : undefined}>
                    {call}
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </details>
    </>
  );
}
