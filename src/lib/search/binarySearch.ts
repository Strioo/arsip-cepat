/** A search over an ascending array: returns the target's index, or -1. */
export type SearchFn = (arr: readonly number[], target: number) => number;

/**
 * Iterative binary search. Time Θ(log n), extra space O(1).
 * Mirrors `CODE_LISTINGS.iterative` shown on the Cara kerja page.
 */
export function binarySearchIterative(arr: readonly number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return mid;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return -1;
}

/**
 * Recursive binary search. Time Θ(log n) from T(n) = T(n/2) + c,
 * extra space O(log n) for the call stack.
 * Mirrors `CODE_LISTINGS.recursive` shown on the Cara kerja page.
 */
export function binarySearchRecursive(
  arr: readonly number[],
  target: number,
  low = 0,
  high = arr.length - 1,
): number {
  if (low > high) return -1;
  const mid = Math.floor((low + high) / 2);
  if (arr[mid] === target) return mid;
  if (arr[mid] < target) return binarySearchRecursive(arr, target, mid + 1, high);
  return binarySearchRecursive(arr, target, low, mid - 1);
}

/** Number of midpoints inspected; identical for both versions. */
export function countComparisons(arr: readonly number[], target: number): number {
  let low = 0;
  let high = arr.length - 1;
  let count = 0;
  while (low <= high) {
    count++;
    const mid = Math.floor((low + high) / 2);
    if (arr[mid] === target) return count;
    if (arr[mid] < target) low = mid + 1;
    else high = mid - 1;
  }
  return count;
}
