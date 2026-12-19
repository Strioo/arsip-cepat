import type { BenchRow } from "./runBenchmark";

export type ChartMetric = "time" | "steps";
export type SeriesKey = "iterative" | "recursive" | "steps";

export interface ChartPadding {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface ChartGeometry {
  series: { key: SeriesKey; points: { x: number; y: number }[] }[];
  yMax: number;
  xTicks: { x: number; label: string }[];
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const HEADROOM = 1.12;

const value: Record<SeriesKey, (r: BenchRow) => number | null> = {
  iterative: (r) => r.iterativeNs,
  recursive: (r) => r.recursiveNs,
  steps: (r) => r.steps,
};

/** Pixel geometry for the line chart: log10(n) on x, linear values on y. */
export function toChartPoints(
  rows: readonly BenchRow[],
  metric: ChartMetric,
  width: number,
  height: number,
  pad: ChartPadding,
): ChartGeometry {
  const logs = rows.map((r) => Math.log10(r.n));
  const xMin = Math.min(0, ...logs);
  const xMax = Math.max(1, ...logs);
  const x = (log: number) => pad.left + ((log - xMin) / (xMax - xMin)) * (width - pad.left - pad.right);

  const keys: SeriesKey[] =
    metric === "steps"
      ? ["steps"]
      : (["iterative", "recursive"] as const).filter((k) => rows.some((r) => value[k](r) !== null));

  const all = keys.flatMap((k) => rows.map(value[k]).filter((v): v is number => v !== null));
  const yMax = (Math.max(0, ...all) || 1) * HEADROOM;
  const y = (v: number) => pad.top + (1 - v / yMax) * (height - pad.top - pad.bottom);

  const series = keys.map((key) => ({
    key,
    points: rows.flatMap((r) => {
      const v = value[key](r);
      return v === null ? [] : [{ x: x(Math.log10(r.n)), y: y(v) }];
    }),
  }));

  const xTicks: ChartGeometry["xTicks"] = [];
  for (let e = Math.ceil(xMin); e <= Math.floor(xMax); e++) {
    xTicks.push({ x: x(e), label: `10${[...String(e)].map((d) => SUPERSCRIPT[Number(d)]).join("")}` });
  }

  return { series, yMax, xTicks };
}
