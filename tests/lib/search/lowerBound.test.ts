import { describe, expect, it } from "vitest";
import { findRange, lowerBoundIterative, lowerBoundRecursive } from "@/lib/search/lowerBound";
import { seededRandom, sortedArray } from "../../helpers/random";

describe.each(["iterative", "recursive"] as const)("findRange (%s)", (version) => {
  it("returns every repeated key as a half-open range", () => {
    expect(findRange([1, 2, 2, 2, 3], 2, version)).toMatchObject({ start: 1, end: 4 });
  });

  it("returns an empty range at the insertion point when the key is missing", () => {
    expect(findRange([1, 2, 2, 2, 3], 0, version)).toMatchObject({ start: 0, end: 0 });
    expect(findRange([1, 2, 2, 2, 3], 9, version)).toMatchObject({ start: 5, end: 5 });
  });

  it("handles an empty array without comparisons", () => {
    expect(findRange([], 4, version)).toEqual({ start: 0, end: 0, comparisons: 0 });
  });

  it("stays within two logarithmic searches on 55,500 records", () => {
    const keys = Array.from({ length: 55500 }, (_, i) => 18 + Math.floor(i / 820));
    const { comparisons } = findRange(keys, 45, version);
    expect(comparisons).toBeLessThanOrEqual(2 * (Math.floor(Math.log2(55500)) + 1));
  });
});

describe("lower bound versions agree", () => {
  it("on 200 random sorted arrays with duplicates", () => {
    const random = seededRandom(7);
    for (let round = 0; round < 200; round++) {
      const arr = sortedArray(random, Math.floor(random() * 300), true);
      const lo = arr.length ? arr[0] - 1 : 0;
      const hi = arr.length ? arr[arr.length - 1] + 1 : 0;
      for (let t = lo; t <= hi; t++) {
        const a = findRange(arr, t, "iterative");
        const b = findRange(arr, t, "recursive");
        expect(b).toEqual(a);
        expect(a.end - a.start).toBe(arr.filter((v) => v === t).length);
      }
    }
  });

  it("count one comparison per midpoint", () => {
    const counterA = { count: 0 };
    const counterB = { count: 0 };
    expect(lowerBoundIterative([10, 20, 30, 40], 30, counterA)).toBe(2);
    expect(lowerBoundRecursive([10, 20, 30, 40], 30, counterB)).toBe(2);
    expect(counterA.count).toBe(2);
    expect(counterB.count).toBe(2);
  });
});
