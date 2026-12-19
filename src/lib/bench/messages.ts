import type { BenchConfig, BenchRow } from "./runBenchmark";

export type BenchRequest = { type: "run"; config: BenchConfig; datasetKeys: number[] };

export type BenchResponse =
  | { type: "row"; row: BenchRow; done: number; total: number }
  | { type: "done" }
  | { type: "error"; message: string };
