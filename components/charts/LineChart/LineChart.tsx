"use client";

import { TextLink } from "@/components/primitives/TextLink";
import { useId, useState, type CSSProperties } from "react";
import { Readout, type ChartPoint } from "@/components/charts/ColumnChart";

export interface LineChartProps {
  heading: string;
  headingId: string;
  /** What it follows, in her words, under the heading: the post's first line. */
  subject?: string;
  /** What the subject is and when, over it, for example "LinkedIn post · published Dec 4". With it,
   *  the subject is drawn as a card, as her things are in Awaiting Feedback. */
  subjectMeta?: string;
  /** Where she can see the subject itself, and the link's words. */
  subjectHref?: string;
  subjectLink?: string;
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
 * gridlines at the top, the middle and zero; each point's number sits over it, in place of a scale. Each point is a button, wider
 * than its marker, that sets the readout above the chart and moves the crosshair to it; the
 * latest point is chosen at first. Its numbers are also a table for screen readers.
 */
export function LineChart({ heading, headingId, subject, subjectMeta, subjectHref, subjectLink, lead, points, readout, facts, table, format = plain, start, demo }: LineChartProps) {
  /** The top of the scale rounds up to a multiple of this. */
  const step = 250;
  const last = points.length - 1;
  const [at, setAt] = useState(start ?? last);
  // The range hugs the numbers (14 Dec), so a climb from 860 to 1,030 shows as one rather than a
  // flat line at the top of a scale from zero. Each point's number says the value exactly.
  const values = points.map((p) => p.value);
  const high = Math.max(0, ...values);
  const low = Math.min(high, ...values);
  const spread = Math.max(high - low, step / 5);
  const min = Math.max(0, low - spread * 0.35);
  const max = Math.max(min + step / 5, high + spread * 0.35);
  const x = (i: number) => PAD.left + (last ? i / last : 0.5) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  // The area under the line, down to the plot's foot, in the bars' blue (14 Dec).
  const area = `${line} L${x(last).toFixed(1)},${H - PAD.bottom} L${x(0).toFixed(1)},${H - PAD.bottom} Z`;
  const fillId = useId();
  const grid = [min, (min + max) / 2, max];
  const chosen = points[at];
  return (
    <section className="ewr__chart" aria-labelledby={headingId}>
      <h3 className="ewr__chart-title" id={headingId}>
        {heading}
      </h3>
      {/* The day picked, over her post (14 Dec). */}
      {/* With her post as a card, its caption sits under the heading, over the card (14 Dec). */}
      {lead && subject && subjectMeta ? <p className="ewr__lead">{lead}</p> : null}
      {subject && subjectMeta ? (
        <div className="ehome-done__item action-card--kind-post ewr__post-card">
          <div className="ehome-done__text">
            <div className="action-card__top">
              <span className="action-card__dot" aria-hidden="true" />
              <p className="action-card__label">
                <span className="action-card__type">{subjectMeta}</span>
              </p>
            </div>
            <p className="ehome-done__title">{subject}</p>
            {/* What it has drawn so far sits with the post (14 Dec). */}
            {facts ? <p className="ehome-done__detail ewr__post-facts">{facts}</p> : null}
            {subjectHref && subjectLink ? (
              <TextLink href={subjectHref} tone="standalone" className="ewr__post-link">
                {subjectLink}
              </TextLink>
            ) : null}
          </div>
        </div>
      ) : subject ? (
        <p className="ewr__post">{subject}</p>
      ) : null}
      {lead && !(subject && subjectMeta) ? <p className="ewr__lead">{lead}</p> : null}
      <output className="ewr__readout" aria-live="polite">
        {chosen ? <Readout text={readout(chosen)} /> : null}
      </output>
      <div className="ewr-line">
        <div className="ewr-line__plot">
          <svg className="ewr-line__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id={fillId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" className="ewr-line__fill-top" />
                <stop offset="100%" className="ewr-line__fill-base" />
              </linearGradient>
            </defs>
            <path className="ewr-line__area" d={area} fill={`url(#${fillId})`} />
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
          {/* Each point's number over it (14 Dec): a scale only said "somewhere between 625 and
              1,250"; the day picked is set in full ink. */}
          {points.map((p, i) => (
            <span
              key={`${p.label}-value`}
              className={`ewr-line__value${i === at ? " is-on" : ""}`}
              style={{ insetInlineStart: `${(x(i) / W) * 100}%`, insetBlockStart: `${(y(p.value) / H) * 100}%` }}
              aria-hidden="true"
            >
              {format(p.value)}
            </span>
          ))}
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
      {facts && !(subject && subjectMeta) ? <p className="ewr__facts">{facts}</p> : null}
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
