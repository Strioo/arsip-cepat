import { describe, expect, it } from "vitest";
import { measureNsPerSearch } from "@/lib/bench/measure";

/** A fake clock that advances 2^-10 ms (exact in binary) on every search call. */
function fakeClock() {
  const state = { ms: 0, calls: 0, callsAtFirstRead: -1, batchStarts: [] as number[] };
  const fn = () => {
    state.calls++;
    state.ms += 1 / 1024;
    return -1;
  };
  const now = () => {
    if (state.callsAtFirstRead === -1) state.callsAtFirstRead = state.calls;
    return state.ms;
  };
  return { state, fn, now };
}

describe("measureNsPerSearch", () => {
  it("warms up with 2,000 calls before reading the clock", () => {
    const { state, fn, now } = fakeClock();
    measureNsPerSearch(fn, [1, 2, 3], [1], now);
    expect(state.callsAtFirstRead).toBe(2000);
  });

  it("doubles repetitions until a batch lasts at least 8 ms, then reports ns per search", () => {
    const { fn, now } = fakeClock();
    // 16,000 calls x (1/1024) ms = 15.625 ms per batch -> 976.5625 ns per call
    expect(measureNsPerSearch(fn, [1, 2, 3], [1], now)).toBe(976.5625);
  });

  it("returns the median of seven batches", () => {
    // Per-call cost (ms) of each batch; all >= 0.008 so 1,000 reps already last >= 8 ms.
    const perCall = [0.01, 0.09, 0.02, 0.08, 0.03, 0.07, 0.05];
    let ms = 0;
    let reads = 0;
    const fn = () => {
      // reads 1,3,5,... open batch 0,1,2,...; warm-up happens before any read
      const batch = Math.min(Math.floor(reads / 2), perCall.length - 1);
      ms += reads === 0 ? 0 : perCall[batch];
      return -1;
    };
    const now = () => {
      reads++;
      return ms;
    };
    // ns per call per batch: 10,000 90,000 20,000 80,000 30,000 70,000 50,000 -> median 50,000
    expect(measureNsPerSearch(fn, [1], [1], now)).toBeCloseTo(50000, 3);
  });
});
