import { describe, expect, it } from "vitest";
import { resultsToCsv } from "@/lib/bench/csv";
import { toChartPoints } from "@/lib/bench/chart";
import { runBenchmark, type BenchRow } from "@/lib/bench/runBenchmark";

describe("runBenchmark", () => {
  it("measures each distinct size once, smallest first, reporting progress", () => {
    const progress: [number, number, number][] = [];
    const rows = runBenchmark(
      { versions: "iterative", scenario: "worst", sizes: [100, 10, 10] },
      [],
      (row, done, total) => progress.push([row.n, done, total]),
    );
    expect(rows.map((r) => r.n)).toEqual([10, 100]);
    expect(progress).toEqual([
      [10, 1, 2],
      [100, 2, 2],
    ]);
    expect(rows.every((r) => r.iterativeNs !== null && r.iterativeNs > 0)).toBe(true);
    expect(rows.every((r) => r.recursiveNs === null)).toBe(true);
  });

  it("counts 10 worst-case steps for 1,000 records", () => {
    const [row] = runBenchmark({ versions: "recursive", scenario: "worst", sizes: [1000] }, [], () => {});
    expect(row.steps).toBe(10);
    expect(row.log2n).toBeCloseTo(9.9658, 3);
    expect(row.iterativeNs).toBeNull();
    expect(row.recursiveNs).toBeGreaterThan(0);
  });
});

const sample: BenchRow = { n: 1000, log2n: Math.log2(1000), steps: 10, iterativeNs: 16.2, recursiveNs: 52 };

describe("resultsToCsv", () => {
  it("writes a header and dot-decimal rows", () => {
    expect(resultsToCsv([sample]).split("\n")).toEqual([
      "n,log2_n,steps,iterative_ns,recursive_ns,ratio",
      "1000,9.966,10,16.200,52.000,3.210",
    ]);
  });

  it("leaves cells empty for a version that was not measured", () => {
    const line = resultsToCsv([{ ...sample, recursiveNs: null }]).split("\n")[1];
    expect(line).toBe("1000,9.966,10,16.200,,");
  });
});

describe("toChartPoints", () => {
  const pad = { left: 60, right: 80, top: 10, bottom: 30 };
  const rows: BenchRow[] = [
    { n: 1, log2n: 0, steps: 1, iterativeNs: 4, recursiveNs: 10 },
    { n: 1000, log2n: Math.log2(1000), steps: 10, iterativeNs: 16, recursiveNs: 50 },
  ];

  it("spans the plot width on a log10 axis", () => {
    const chart = toChartPoints(rows, "time", 600, 300, pad);
    const iterative = chart.series.find((s) => s.key === "iterative")!;
    expect(iterative.points[0].x).toBe(pad.left);
    expect(iterative.points[1].x).toBe(600 - pad.right);
    expect(chart.xTicks.map((t) => t.label)).toEqual(["10⁰", "10¹", "10²", "10³"]);
  });

  it("leaves headroom above the largest value", () => {
    const chart = toChartPoints(rows, "time", 600, 300, pad);
    expect(chart.yMax).toBeCloseTo(56, 6);
    const recursive = chart.series.find((s) => s.key === "recursive")!;
    expect(recursive.points[1].y).toBeGreaterThan(pad.top);
  });

  it("draws a single steps series for the steps metric", () => {
    const chart = toChartPoints(rows, "steps", 600, 300, pad);
    expect(chart.series.map((s) => s.key)).toEqual(["steps"]);
  });

  it("omits a version that was not measured", () => {
    const only = rows.map((r) => ({ ...r, recursiveNs: null }));
    expect(toChartPoints(only, "time", 600, 300, pad).series.map((s) => s.key)).toEqual(["iterative"]);
  });
});
