import {
  binarySearchIterative,
  binarySearchRecursive,
  countComparisons,
  type SearchFn,
} from "@/lib/search/binarySearch";
import type { Version } from "@/lib/search/trace";
import { buildKeys } from "./keys";
import { measureNsPerSearch } from "./measure";
import { buildTargets, type Scenario } from "./targets";

export interface BenchConfig {
  versions: "both" | Version;
  scenario: Scenario;
  sizes: number[];
}

export interface BenchRow {
  n: number;
  log2n: number;
  steps: number;
  iterativeNs: number | null;
  recursiveNs: number | null;
}

const STEP_SAMPLE = 64;
const recursive: SearchFn = (arr, target) => binarySearchRecursive(arr, target);

/** Runs one benchmark configuration; key and target construction stay outside the timed region. */
export function runBenchmark(
  config: BenchConfig,
  datasetKeys: readonly number[],
  onRow: (row: BenchRow, done: number, total: number) => void,
  now?: () => number,
): BenchRow[] {
  const sizes = [...new Set(config.sizes)].sort((a, b) => a - b);
  const rows: BenchRow[] = [];

  sizes.forEach((n, i) => {
    const keys = buildKeys(n, datasetKeys);
    const targets = buildTargets(keys, config.scenario);
    const sample = targets.slice(0, STEP_SAMPLE);
    const steps = Math.round(sample.reduce((sum, t) => sum + countComparisons(keys, t), 0) / sample.length);

    const row: BenchRow = {
      n,
      log2n: Math.log2(n),
      steps,
      iterativeNs:
        config.versions === "recursive" ? null : measureNsPerSearch(binarySearchIterative, keys, targets, now),
      recursiveNs: config.versions === "iterative" ? null : measureNsPerSearch(recursive, keys, targets, now),
    };
    rows.push(row);
    onRow(row, i + 1, sizes.length);
  });

  return rows;
}
