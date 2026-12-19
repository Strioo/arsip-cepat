import type { SearchFn } from "@/lib/search/binarySearch";

const WARM_UP_CALLS = 2000;
const START_REPS = 1000;
const MIN_BATCH_MS = 8;
const BATCHES = 7;

/**
 * Median time of one search, in nanoseconds.
 *
 * A single binary search finishes far below the browser timer's resolution, so each
 * batch repeats the search until it lasts at least 8 ms; the median of 7 batches
 * resists outliers from garbage collection or other tabs.
 */
export function measureNsPerSearch(
  fn: SearchFn,
  keys: readonly number[],
  targets: readonly number[],
  now: () => number = () => performance.now(),
): number {
  const t = targets.length;
  let sink = 0; // consumed below so the engine cannot drop the calls as dead code

  for (let i = 0; i < WARM_UP_CALLS; i++) sink += fn(keys, targets[i % t]);

  let reps = START_REPS;
  const samples: number[] = [];
  while (samples.length < BATCHES) {
    const start = now();
    for (let i = 0; i < reps; i++) sink += fn(keys, targets[i % t]);
    const elapsed = now() - start;
    if (elapsed < MIN_BATCH_MS) {
      reps *= 2;
      continue;
    }
    samples.push((elapsed * 1e6) / reps);
  }

  (globalThis as { __benchSink?: number }).__benchSink = sink;
  samples.sort((a, b) => a - b);
  return samples[Math.floor(BATCHES / 2)];
}
