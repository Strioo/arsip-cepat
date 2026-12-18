import { describe, expect, it } from "vitest";
import { binarySearchIterative, countComparisons } from "@/lib/search/binarySearch";
import { buildTrace, CODE_LISTINGS } from "@/lib/search/trace";
import { AGES } from "../../helpers/random";

describe("buildTrace (iterative)", () => {
  it("opens three folders to find age 52", () => {
    const frames = buildTrace(AGES, 52, "iterative");
    expect(frames.map((f) => f.mid)).toEqual([7, 11, 9]);
    expect(frames.map((f) => f.codeLine)).toEqual([6, 7, 5]);
    expect(frames.map((f) => f.message)).toEqual([
      "Map tengah berusia 45, terlalu muda. Separuh kiri dibuang.",
      "Map tengah berusia 61, terlalu tua. Separuh kanan dibuang.",
      "Ketemu. Map posisi 9 berusia 52.",
    ]);
    const last = frames.at(-1)!;
    expect(last.found).toBe(true);
    expect(last.done).toBe(true);
    expect(last.opened).toBe(3);
  });

  it("ends with an empty shelf when the age is missing", () => {
    const frames = buildTrace(AGES, 30, "iterative");
    const last = frames.at(-1)!;
    expect(last).toMatchObject({ mid: null, done: true, found: false, codeLine: 9 });
    expect(last.message).toBe("Rak habis. Tidak ada pasien berusia 30.");
    expect(last.opened).toBe(countComparisons(AGES, 30));
  });

  it("only marks the last frame as done", () => {
    const frames = buildTrace(AGES, 30, "iterative");
    expect(frames.slice(0, -1).every((f) => !f.done)).toBe(true);
  });
});

describe("buildTrace (recursive)", () => {
  it("visits the same folders as the iterative version", () => {
    for (const t of [52, 30]) {
      expect(buildTrace(AGES, t, "recursive").map((f) => f.mid)).toEqual(
        buildTrace(AGES, t, "iterative").map((f) => f.mid),
      );
    }
  });

  it("grows the call stack by one call per frame", () => {
    const frames = buildTrace(AGES, 52, "recursive");
    expect(frames.map((f) => f.callStack.length)).toEqual([1, 2, 3]);
    expect(frames[0].callStack[0]).toBe("binarySearchRec(arr, 52, 0, 14)");
    expect(frames.at(-1)!.codeLine).toBe(4);
  });

  it("points at the base case when the age is missing", () => {
    expect(buildTrace(AGES, 30, "recursive").at(-1)!.codeLine).toBe(2);
  });
});

describe("buildTrace agrees with binarySearchIterative", () => {
  it("for every target from 0 to 100", () => {
    for (let t = 0; t <= 100; t++) {
      const last = buildTrace(AGES, t, "iterative").at(-1)!;
      expect(last.found).toBe(binarySearchIterative(AGES, t) !== -1);
    }
  });
});

describe("CODE_LISTINGS", () => {
  it("highlights real lines for every code line a trace can point at", () => {
    expect(CODE_LISTINGS.iterative[4]).toContain("return mid");
    expect(CODE_LISTINGS.iterative[8]).toContain("return -1");
    expect(CODE_LISTINGS.recursive[1]).toContain("return -1");
    expect(CODE_LISTINGS.recursive[3]).toContain("return mid");
  });
});
