"use client";

import Link from "next/link";
import { ColumnChart } from "@/components/charts/ColumnChart";
import { LineChart } from "@/components/charts/LineChart";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { Icon } from "@/components/primitives/Icon";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { POST_VIEWS, WEEK_DAYS, WEEK_MADE, WEEK_REVIEW_COPY as C } from "./week-review";

/**
 * Her week in review, from the card on Day 7's Home: a full-screen card with the
 * week's headline number, what she made as tiles, her moves day by day as bars, how her post
 * landed as a line, an affirmation about her progress, and one idea for the week ahead.
 *
 * Both charts are one series in the chart ink, so they need no legend; the heading names each.
 * Each column is a button (bigger than its mark) that sets the readout above the chart, the
 * phone's version of a hover tooltip; each chart also has its numbers as a hidden table.
 */

const fmt = (n: number) => n.toLocaleString("en-US");

function DayBars() {
  return (
    <ColumnChart
      heading={C.daysHeading}
      headingId="ewr-days"
      lead={C.daysLead}
      points={WEEK_DAYS.map((d) => ({ label: d.day, short: d.short, value: d.moves, note: d.what }))}
      readout={(p) => C.dayRead(p.label, p.value, p.note ?? "")}
      table={{ caption: C.tableLabel(C.daysHeading), labelColumn: C.dayCol, valueColumn: C.movesCol }}
    />
  );
}

/** The plot's size in its own units; the SVG stretches to the column's width. */
function PostLine() {
  return (
    <LineChart
      heading={C.postHeading}
      headingId="ewr-post"
      subject={C.postTitle}
      lead={C.postLead}
      points={POST_VIEWS.map((p) => ({ label: p.day, short: p.short, value: p.views }))}
      readout={(p) => C.postRead(p.label, fmt(p.value))}
      facts={C.postFacts}
      table={{ caption: C.tableLabel(C.postHeading), labelColumn: C.dayCol, valueColumn: C.viewsCol }}
      format={fmt}
    />
  );
}

export function WeekReview({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} label={C.heading} size="full" className="ewr">
      {open ? (
        <>
          <div className="ehome-takeover__bar">
            <CloseButton className="ehome-sheet__close" label={C.close} onClick={onClose} />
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
