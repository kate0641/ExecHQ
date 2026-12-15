"use client";

import { useState, type CSSProperties } from "react";
import { Disc } from "@/components/primitives/Disc";

export interface ChartPoint {
  /** In full, for the readout and the table: "Thu 3 Dec". */
  label: string;
  /** Under its column: "Thu". */
  short: string;
  value: number;
  /** What happened, said in the readout. */
  note?: string;
}

export interface ColumnChartProps {
  heading: string;
  headingId: string;
  lead?: string;
  points: readonly ChartPoint[];
  /** The readout above the chart for the chosen column. */
  readout: (point: ChartPoint) => string;
  /** The same numbers as a table, for screen readers. */
  table: { caption: string; labelColumn: string; valueColumn: string };
  /** The chart's total as a card under the words, as the line chart's post card: the figure, what
   *  it counts and a line under it. Week in review: "6 moves this week, across 5 of your 7 days". */
  total?: { value: string | number; label: string; sub?: string };
  /** Catalogue only: the column chosen at first; the biggest by default. */
  start?: number;
  /** Catalogue only: shows the first unchosen column in a state a static page can't reach. */
  demo?: "hover" | "focus";
}

/** A chart's readout line, its date in bold: "**Dec 9**: 2 moves…" (14 Dec). Both charts use it. */
export function Readout({ text }: { text: string }) {
  const cut = text.indexOf(": ");
  if (cut < 0) return <>{text}</>;
  return (
    <>
      <strong>{text.slice(0, cut)}</strong>
      {text.slice(cut)}
    </>
  );
}

/**
 * One series as columns, in the chart ink, so it needs no legend: the heading names it. Each
 * column is a button, bigger than its mark, that sets the readout under the total, by the chart, the phone's
 * version of a hover tooltip. Its numbers are also a table for screen readers.
 */
export function ColumnChart({ heading, headingId, lead, points, readout, table, total, start, demo }: ColumnChartProps) {
  const biggest = points.reduce((best, p, i) => (p.value > points[best].value ? i : best), 0);
  const [at, setAt] = useState(start ?? biggest);
  // A step of headroom, so the biggest column doesn't fill the box.
  const max = Math.max(1, ...points.map((p) => p.value)) + 1;
  const chosen = points[at];
  const demoAt = demo ? points.findIndex((_, i) => i !== at) : -1;
  return (
    <section className="ewr__chart" aria-labelledby={headingId}>
      <h3 className="ewr__chart-title" id={headingId}>
        {heading}
      </h3>
      {lead ? <p className="ewr__lead">{lead}</p> : null}
      {total ? (
        <div className="ehome-done__item ewr__post-card ewr__total-card">
          <p className="ewr__hero">
            <Disc tone="secondary" size="lg" count={Number(total.value)} />
            <span className="ewr__hero-words">
              <span className="ewr__hero-label">{total.label}</span>
              {total.sub ? <span className="ewr__hero-sub">{total.sub}</span> : null}
            </span>
          </p>
        </div>
      ) : null}
      <output className="ewr__readout" aria-live="polite">
        {chosen ? <Readout text={readout(chosen)} /> : null}
      </output>
      <div className="ewr-bars" style={{ "--cols": points.length } as CSSProperties}>
        {points.map((p, i) => (
          <button key={p.label} type="button" className={i === demoAt ? `ewr-bars__col is-${demo}` : "ewr-bars__col"} aria-pressed={i === at} aria-label={readout({ ...p, note: undefined })} onClick={() => setAt(i)}>
            <span className="ewr-bars__track" aria-hidden="true">
              <span className="ewr-bars__bar" style={{ blockSize: `${(p.value / max) * 100}%` }} />
            </span>
            <span className="ewr-bars__label" aria-hidden="true">
              {p.short}
            </span>
          </button>
        ))}
      </div>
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
              <td>{p.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export default ColumnChart;
