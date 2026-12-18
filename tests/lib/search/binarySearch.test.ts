import { describe, expect, it } from "vitest";
import {
  binarySearchIterative,
  binarySearchRecursive,
  countComparisons,
} from "@/lib/search/binarySearch";
import { AGES, seededRandom, sortedArray } from "../../helpers/random";

const versions = [
  ["iterative", binarySearchIterative],
  ["recursive", (arr: readonly number[], t: number) => binarySearchRecursive(arr, t)],
] as const;

describe.each(versions)("binary search (%s)", (_name, search) => {
  it("returns -1 for an empty array", () => {
    expect(search([], 3)).toBe(-1);
  });

  it("handles a single element", () => {
    expect(search([5], 5)).toBe(0);
    expect(search([5], 4)).toBe(-1);
    expect(search([5], 6)).toBe(-1);
  });

  it("finds age 52 at index 9 and misses age 30", () => {
    expect(search(AGES, 52)).toBe(9);
    expect(search(AGES, 30)).toBe(-1);
  });

  it("returns an index holding the target when values repeat", () => {
    const arr = [1, 2, 2, 2, 3];
    const i = search(arr, 2);
    expect(arr[i]).toBe(2);
  });
});

describe("iterative and recursive agree", () => {
  it("on 200 random sorted arrays, for every element and both out-of-range targets", () => {
    const random = seededRandom(42);
    for (let round = 0; round < 200; round++) {
      const arr = sortedArray(random, Math.floor(random() * 501), false);
      const targets = arr.length ? [...arr, arr[0] - 1, arr[arr.length - 1] + 1] : [0];
      for (const t of targets) {
        const a = binarySearchIterative(arr, t);
        const b = binarySearchRecursive(arr, t);
        expect(b).toBe(a);
        if (a !== -1) expect(arr[a]).toBe(t);
        else expect(arr.includes(t)).toBe(false);
      }
    }
  });
});

describe("countComparisons", () => {
  it("is 0 for an empty array", () => {
    expect(countComparisons([], 1)).toBe(0);
  });

  it("opens three folders to find age 52", () => {
    expect(countComparisons(AGES, 52)).toBe(3);
  });

  it.each([1, 10, 100, 1000, 10000, 100000, 1000000, 5000000])(
    "worst case for n = %i stays within floor(log2 n) + 1 and never throws",
    (n) => {
      const arr = Array.from({ length: n }, (_, i) => 2 * i);
      const limit = Math.floor(Math.log2(n)) + 1;
      for (const t of [-1, 2 * n]) {
        expect(binarySearchIterative(arr, t)).toBe(-1);
        expect(binarySearchRecursive(arr, t)).toBe(-1);
        expect(countComparisons(arr, t)).toBeLessThanOrEqual(limit);
      }
    },
  );
});
