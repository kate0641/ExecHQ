"use client";

import { useState, type CSSProperties } from "react";
import type { ChartPoint } from "@/components/charts/ColumnChart";

export interface LineChartProps {
  heading: string;
  headingId: string;
  /** What it follows, in her words, under the heading: the post's first line. */
  subject?: string;
  lead?: string;
  points: readonly ChartPoint[];
  /** The readout above the chart for the chosen point. */
  readout: (point: ChartPoint) => string;
  /** A line of facts under the chart. */
  facts?: string;
  /** The same numbers as a table, for screen readers. */
  table: { caption: string; labelColumn: string; valueColumn: string };
  /** How numbers are written: 1,240. */
  format?: (n: number) => string;
  /** Catalogue only: the point chosen at first; the latest by default. */
  start?: number;
  /** Catalogue only: shows the first point's button focused, which a static page can't do. */
  demo?: "focus";
}

const W = 300;
const H = 120;
const PAD = { top: 12, right: 12, bottom: 8, left: 12 };
const plain = (n: number) => n.toLocaleString("en-US");

/**
 * One series as a line, in the chart ink, so it needs no legend: the heading names it. Light
 * gridlines at the top, the middle and zero, labelled at the left. Each point is a button, wider
 * than its marker, that sets the readout above the chart and moves the crosshair to it; the
 * latest point is chosen at first. Its numbers are also a table for screen readers.
 */
export function LineChart({ heading, headingId, subject, lead, points, readout, facts, table, format = plain, start, demo }: LineChartProps) {
  /** The top of the scale rounds up to a multiple of this. */
  const step = 250;
  const last = points.length - 1;
  const [at, setAt] = useState(start ?? last);
  const max = Math.max(step, Math.ceil(Math.max(0, ...points.map((p) => p.value)) / step) * step);
  const x = (i: number) => PAD.left + (last ? i / last : 0.5) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const grid = [0, max / 2, max];
  const chosen = points[at];
  return (
    <section className="ewr__chart" aria-labelledby={headingId}>
      <h3 className="ewr__chart-title" id={headingId}>
        {heading}
      </h3>
      {subject ? <p className="ewr__post">{subject}</p> : null}
      {lead ? <p className="ewr__lead">{lead}</p> : null}
      <output className="ewr__readout" aria-live="polite">
        {chosen ? readout(chosen) : null}
      </output>
      <div className="ewr-line">
        <div className="ewr-line__plot">
          <svg className="ewr-line__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {grid.map((g) => (
              <line key={g} className="ewr-line__grid" x1={0} x2={W} y1={y(g)} y2={y(g)} vectorEffect="non-scaling-stroke" />
            ))}
            {chosen ? <line className="ewr-line__cross" x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} vectorEffect="non-scaling-stroke" /> : null}
            <path className="ewr-line__path" d={line} vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Markers in HTML, so they stay round however wide the column is. */}
          {points.map((p, i) => (
            <span
              key={p.label}
              className={`ewr-line__dot${i === at ? " is-on" : ""}`}
              style={{ insetInlineStart: `${(x(i) / W) * 100}%`, insetBlockStart: `${(y(p.value) / H) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <span className="ewr-line__axis" aria-hidden="true">
            <span>{format(max)}</span>
            <span>{format(max / 2)}</span>
          </span>
          <div className="ewr-line__hits" style={{ "--cols": points.length } as CSSProperties}>
            {points.map((p, i) => (
              <button key={p.label} type="button" className={demo && i === 0 ? `is-${demo}` : undefined} aria-pressed={i === at} aria-label={readout(p)} onClick={() => setAt(i)} />
            ))}
          </div>
        </div>
        <div className="ewr-line__labels" aria-hidden="true">
          {points.map((p) => (
            <span key={p.label}>{p.short}</span>
          ))}
        </div>
      </div>
      {facts ? <p className="ewr__facts">{facts}</p> : null}
      <table className="u-visually-hidden">
        <caption>{table.caption}</caption>
        <thead>
          <tr>
            <th scope="col">{table.labelColumn}</th>
            <th scope="col">{table.valueColumn}</th>
          </tr>
        </thead>
        <tbody>
          {points.map((p) => (
            <tr key={p.label}>
              <th scope="row">{p.label}</th>
              <td>{format(p.value)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default LineChart;
