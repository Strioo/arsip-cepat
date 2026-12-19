import { describe, expect, it } from "vitest";
import { buildKeys } from "@/lib/bench/keys";
import { buildTargets } from "@/lib/bench/targets";

describe("buildKeys", () => {
  it("continues the dataset keys with their last step", () => {
    expect(buildKeys(5, [10, 20, 30])).toEqual([10, 20, 30, 40, 50]);
  });

  it("takes a prefix when n is smaller than the dataset", () => {
    expect(buildKeys(2, [10, 20, 30])).toEqual([10, 20]);
  });

  it("counts from 1 without dataset keys", () => {
    expect(buildKeys(3, [])).toEqual([1, 2, 3]);
  });

  it("stays strictly ascending past the dataset", () => {
    const dataset = Array.from({ length: 55500 }, (_, i) => i + 1);
    const keys = buildKeys(100000, dataset);
    expect(keys).toHaveLength(100000);
    for (let i = 1; i < keys.length; i++) expect(keys[i]).toBeGreaterThan(keys[i - 1]);
  });
});

describe("buildTargets", () => {
  it("always picks the middle key in the best case", () => {
    const targets = buildTargets([1, 2, 3, 4, 5, 6, 7, 8, 9], "best");
    expect(targets).toHaveLength(256);
    expect(new Set(targets)).toEqual(new Set([5]));
  });

  it("alternates below-minimum and above-maximum keys in the worst case", () => {
    const targets = buildTargets([10, 20, 30], "worst");
    expect(targets).toHaveLength(256);
    expect(targets.slice(0, 4)).toEqual([9, 31, 9, 31]);
  });

  it("draws present keys in the average case", () => {
    const targets = buildTargets([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], "average", 256, () => 0.5);
    expect(new Set(targets)).toEqual(new Set([6]));
  });
});
