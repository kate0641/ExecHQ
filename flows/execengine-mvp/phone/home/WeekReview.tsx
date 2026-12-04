"use client";

import Link from "next/link";
import { useState } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { Icon } from "@/components/primitives/Icon";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { POST_VIEWS, WEEK_DAYS, WEEK_MADE, WEEK_REVIEW_COPY as C } from "./week-review";

/**
 * Her week in review (Erik, 4 Dec), from the card on Day 7's Home: a full-screen card with the
 * week's headline number, what she made as tiles, her moves day by day as bars, how her post
 * landed as a line, an affirmation about her progress, and one idea for the week ahead.
 *
 * Both charts are one series in the chart ink, so they need no legend; the heading names each.
 * Each column is a button (bigger than its mark) that sets the readout above the chart, the
 * phone's version of a hover tooltip; each chart also has its numbers as a hidden table.
 */

const fmt = (n: number) => n.toLocaleString("en-US");

function DayBars() {
  const busiest = WEEK_DAYS.reduce((best, d, i) => (d.moves > WEEK_DAYS[best].moves ? i : best), 0);
  const [at, setAt] = useState(busiest);
  // A step of headroom, so the busiest day doesn't fill the box.
  const max = Math.max(...WEEK_DAYS.map((d) => d.moves)) + 1;
  const d = WEEK_DAYS[at];
  return (
    <section className="ewr__chart" aria-labelledby="ewr-days">
      <h3 className="ewr__chart-title" id="ewr-days">
        {C.daysHeading}
      </h3>
      <p className="ewr__lead">{C.daysLead}</p>
      <output className="ewr__readout" aria-live="polite">
        {C.dayRead(d.day, d.moves, d.what)}
      </output>
      <div className="ewr-bars">
        {WEEK_DAYS.map((day, i) => (
          <button
            key={day.day}
            type="button"
            className="ewr-bars__col"
            aria-pressed={i === at}
            aria-label={C.dayRead(day.day, day.moves, "")}
            onClick={() => setAt(i)}
          >
            <span className="ewr-bars__track" aria-hidden="true">
              <span className="ewr-bars__bar" style={{ blockSize: `${(day.moves / max) * 100}%` }} />
            </span>
            <span className="ewr-bars__label" aria-hidden="true">
              {day.short}
            </span>
          </button>
        ))}
      </div>
      <table className="u-visually-hidden">
        <caption>{C.tableLabel(C.daysHeading)}</caption>
        <thead>
          <tr>
            <th scope="col">{C.dayCol}</th>
            <th scope="col">{C.movesCol}</th>
          </tr>
        </thead>
        <tbody>
          {WEEK_DAYS.map((day) => (
            <tr key={day.day}>
              <th scope="row">{day.day}</th>
              <td>{day.moves}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/** The plot's size in its own units; the SVG stretches to the column's width. */
const W = 300;
const H = 120;
const PAD = { top: 12, right: 12, bottom: 8, left: 12 };

function PostLine() {
  const last = POST_VIEWS.length - 1;
  const [at, setAt] = useState(last);
  const max = Math.ceil(Math.max(...POST_VIEWS.map((p) => p.views)) / 250) * 250;
  const x = (i: number) => PAD.left + (i / last) * (W - PAD.left - PAD.right);
  const y = (v: number) => PAD.top + (1 - v / max) * (H - PAD.top - PAD.bottom);
  const line = POST_VIEWS.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.views).toFixed(1)}`).join(" ");
  const grid = [0, max / 2, max];
  const p = POST_VIEWS[at];
  return (
    <section className="ewr__chart" aria-labelledby="ewr-post">
      <h3 className="ewr__chart-title" id="ewr-post">
        {C.postHeading}
      </h3>
      <p className="ewr__post">{C.postTitle}</p>
      <p className="ewr__lead">{C.postLead}</p>
      <output className="ewr__readout" aria-live="polite">
        {C.postRead(p.day, fmt(p.views))}
      </output>
      <div className="ewr-line">
        <div className="ewr-line__plot">
          <svg className="ewr-line__svg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
            {grid.map((g) => (
              <line key={g} className="ewr-line__grid" x1={0} x2={W} y1={y(g)} y2={y(g)} vectorEffect="non-scaling-stroke" />
            ))}
            <line className="ewr-line__cross" x1={x(at)} x2={x(at)} y1={PAD.top} y2={H - PAD.bottom} vectorEffect="non-scaling-stroke" />
            <path className="ewr-line__path" d={line} vectorEffect="non-scaling-stroke" />
          </svg>
          {/* Markers in HTML, so they stay round however wide the column is. */}
          {POST_VIEWS.map((pt, i) => (
            <span
              key={pt.day}
              className={`ewr-line__dot${i === at ? " is-on" : ""}`}
              style={{ insetInlineStart: `${(x(i) / W) * 100}%`, insetBlockStart: `${(y(pt.views) / H) * 100}%` }}
              aria-hidden="true"
            />
          ))}
          <span className="ewr-line__axis" aria-hidden="true">
            <span>{fmt(max)}</span>
            <span>{fmt(max / 2)}</span>
          </span>
          <div className="ewr-line__hits">
            {POST_VIEWS.map((pt, i) => (
              <button key={pt.day} type="button" aria-pressed={i === at} aria-label={C.postRead(pt.day, fmt(pt.views))} onClick={() => setAt(i)} />
            ))}
          </div>
        </div>
        <div className="ewr-line__labels" aria-hidden="true">
          {POST_VIEWS.map((pt) => (
            <span key={pt.day}>{pt.short}</span>
          ))}
        </div>
      </div>
      <p className="ewr__facts">{C.postFacts}</p>
      <table className="u-visually-hidden">
        <caption>{C.tableLabel(C.postHeading)}</caption>
        <thead>
          <tr>
            <th scope="col">{C.dayCol}</th>
            <th scope="col">{C.viewsCol}</th>
          </tr>
        </thead>
        <tbody>
          {POST_VIEWS.map((pt) => (
            <tr key={pt.day}>
              <th scope="row">{pt.day}</th>
              <td>{fmt(pt.views)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function WeekReview({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label={C.heading} className="ehome-takeover ewr">
      {open ? (
        <>
          <div className="ehome-takeover__bar">
            <button type="button" className="ehome-sheet__close" onClick={onClose}>
              <Icon name="close" size={20} />
              <span className="u-visually-hidden">{C.close}</span>
            </button>
          </div>
          <div className="ehome-takeover__body ewr__body">
            <header className="ewr__head">
              <p className="ehome__eyebrow">
                <Icon name="chart-bar" size={16} />
                {C.dates}
              </p>
              <h2 className="ehome-takeover__title">{C.heading}</h2>
            </header>

            <p className="ewr__hero">
              <span className="ewr__hero-value">{C.hero.value}</span>
              <span className="ewr__hero-label">{C.hero.label}</span>
              <span className="ewr__hero-sub">{C.hero.sub}</span>
            </p>

            <section className="ewr__made" aria-labelledby="ewr-made">
              <h3 className="ewr__chart-title" id="ewr-made">
                {C.madeHeading}
              </h3>
              <ul className="ewr-tiles">
                {WEEK_MADE.map((m) => (
                  <li key={m.label} className={`ewr-tiles__tile${m.value ? "" : " is-zero"}`}>
                    <Icon name={m.icon} size={16} />
                    <span className="ewr-tiles__value">{m.value}</span>
                    <span className="ewr-tiles__label">{m.label}</span>
                  </li>
                ))}
              </ul>
            </section>

            <DayBars />
            <PostLine />

            <section className="ewr__note ewr__note--progress" aria-labelledby="ewr-progress">
              <h3 className="ehome__eyebrow" id="ewr-progress">
                <Icon name="star" size={16} />
                {C.affirmationLabel}
              </h3>
              <p>{C.affirmation}</p>
            </section>

            <section className="ewr__note" aria-labelledby="ewr-idea">
              <h3 className="ehome__eyebrow" id="ewr-idea">
                <Icon name="lightbulb" size={16} />
                {C.ideaLabel}
              </h3>
              <p>{C.idea}</p>
            </section>
          </div>
          <div className="ehome-takeover__foot">
            <Link className="btn btn--primary btn--md" href={`${sectionHref("advisor")}&target=${encodeURIComponent("LinkedIn post")}`}>
              {C.ideaAction}
            </Link>
          </div>
        </>
      ) : null}
    </Sheet>
  );
}
