import { describe, expect, it } from "vitest";
import { halvingSteps } from "@/lib/halving";

describe("halvingSteps", () => {
  it("halves 55,500 folders down to one in 16 rows", () => {
    const steps = halvingSteps(55500);
    expect(steps).toHaveLength(16);
    expect(steps[0]).toBe(55500);
    expect(steps[1]).toBe(27750);
    expect(steps.at(-1)).toBe(1);
  });

  it("returns a single row for one folder", () => {
    expect(halvingSteps(1)).toEqual([1]);
  });
});
