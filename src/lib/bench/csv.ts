import type { BenchRow } from "./runBenchmark";

const fixed = (value: number | null) => (value === null ? "" : value.toFixed(3));

/** Benchmark rows as CSV with a dot decimal separator, for spreadsheets and the report. */
export function resultsToCsv(rows: readonly BenchRow[]): string {
  const lines = rows.map((r) => {
    const ratio = r.iterativeNs !== null && r.recursiveNs !== null ? r.recursiveNs / r.iterativeNs : null;
    return [r.n, fixed(r.log2n), r.steps, fixed(r.iterativeNs), fixed(r.recursiveNs), fixed(ratio)].join(",");
  });
  return ["n,log2_n,steps,iterative_ns,recursive_ns,ratio", ...lines].join("\n");
}
