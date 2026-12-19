import type { Version } from "./trace";

export interface Counter {
  count: number;
}

/** First index with `arr[i] >= target` (`arr.length` if none). One count per midpoint. */
export function lowerBoundIterative(arr: readonly number[], target: number, counter: Counter): number {
  let low = 0;
  let high = arr.length;
  while (low < high) {
    counter.count++;
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] < target) low = mid + 1;
    else high = mid;
  }
  return low;
}

/** Recursive form of `lowerBoundIterative`, over the half-open range [low, high). */
export function lowerBoundRecursive(
  arr: readonly number[],
  target: number,
  counter: Counter,
  low = 0,
  high = arr.length,
): number {
  if (low >= high) return low;
  counter.count++;
  const mid = Math.floor((low + high) / 2);
  return arr[mid] < target
    ? lowerBoundRecursive(arr, target, counter, mid + 1, high)
    : lowerBoundRecursive(arr, target, counter, low, mid);
}

/**
 * All positions holding an integer `target`, as the half-open range [start, end),
 * found with two lower-bound searches (for `target` and `target + 1`).
 */
export function findRange(
  arr: readonly number[],
  target: number,
  version: Version,
): { start: number; end: number; comparisons: number } {
  const lowerBound = version === "iterative" ? lowerBoundIterative : lowerBoundRecursive;
  const counter: Counter = { count: 0 };
  const start = lowerBound(arr, target, counter);
  const end = lowerBound(arr, target + 1, counter);
  return { start, end, comparisons: counter.count };
}
