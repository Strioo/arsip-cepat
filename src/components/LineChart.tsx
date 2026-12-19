"use client";

import { useEffect, useRef, useState } from "react";
import { toChartPoints, type ChartMetric, type SeriesKey } from "@/lib/bench/chart";
import type { BenchRow } from "@/lib/bench/runBenchmark";
import styles from "./LineChart.module.css";

const HEIGHT = 340;
const PAD = { left: 64, right: 84, top: 12, bottom: 34 };
const GRIDLINES = 4;
const formatter = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

const SERIES: Record<SeriesKey, { label: string; color: string }> = {
  iterative: { label: "Iteratif", color: "var(--accent)" },
  recursive: { label: "Rekursif", color: "var(--second)" },
  steps: { label: "Langkah", color: "var(--accent)" },
};

export function LineChart({ rows, metric }: { rows: readonly BenchRow[]; metric: ChartMetric }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const chart = width > 0 ? toChartPoints(rows, metric, width, HEIGHT, PAD) : null;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const summary = chart?.series
    .map((s) => `${SERIES[s.key].label}: ${s.points.length} titik`)
    .join(", ");

  return (
    <div ref={boxRef} className={styles.box}>
      {chart && (
        <svg
          width={width}
          height={HEIGHT}
          role="img"
          aria-label={`Grafik ${metric === "time" ? "waktu" : "langkah"} terhadap jumlah data. ${summary}.`}
        >
          {Array.from({ length: GRIDLINES + 1 }, (_, i) => {
            const v = (chart.yMax * i) / GRIDLINES;
            const y = PAD.top + (1 - i / GRIDLINES) * plotHeight;
            const unit = metric === "time" && i === GRIDLINES ? " ns" : "";
            return (
              <g key={i}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y} y2={y} className={styles.grid} />
                <text x={PAD.left - 10} y={y + 4} textAnchor="end" className={styles.axis}>
                  {formatter.format(v)}
                  {unit}
                </text>
              </g>
            );
          })}
          {chart.xTicks.map((tick) => (
            <text key={tick.label} x={tick.x} y={HEIGHT - 10} textAnchor="middle" className={styles.axis}>
              {tick.label}
            </text>
          ))}
          {chart.series.map(({ key, points }) => {
            const { label, color } = SERIES[key];
            const last = points.at(-1);
            return (
              <g key={key} style={{ color }}>
                <polyline
                  points={points.map((p) => `${p.x},${p.y}`).join(" ")}
                  className={styles.line}
                />
                {points.map((p, i) => (
                  <circle key={i} cx={p.x} cy={p.y} r={3.5} className={styles.dot} />
                ))}
                {last && (
                  <text x={last.x + 10} y={last.y + 4} className={styles.label}>
                    {label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}
