"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/primitives/Button";
import { ColumnChart } from "@/components/charts/ColumnChart";
import { LineChart } from "@/components/charts/LineChart";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { Icon } from "@/components/primitives/Icon";
import { sectionHref, workshopHref } from "@/flows/execengine-mvp/sections";
import { reviewText, WEEK_1, WEEK_REVIEW_COPY as C, type WeekReviewWeek } from "./week-review";

/**
 * Her week in review, from the card on Day 7's Home (her first) or from Your past weeks on
 * Presence (any week): a full-screen card with the
 * week's headline number, what she made as tiles, her moves day by day as bars, how her post
 * landed as a line, an affirmation about her progress, and one idea for the week ahead.
 *
 * Under its dates, Download, Copy and Share take the week away as text: copied, shared from the
 * browser's own menu where there is one (the phone's), or saved as a text file.
 *
 * Both charts are one series in the chart ink, so they need no legend; the heading names each.
 * Each column is a button (bigger than its mark) that sets the readout above the chart, the
 * phone's version of a hover tooltip; each chart also has its numbers as a hidden table.
 */

const fmt = (n: number) => n.toLocaleString("en-US");

function DayBars({ week }: { week: WeekReviewWeek }) {
  return (
    <ColumnChart
      heading={C.daysHeading}
      headingId="ewr-days"
      lead={C.daysLead}
      points={week.days.map((d) => ({ label: d.day, short: d.short, value: d.moves, note: d.what }))}
      readout={(p) => C.dayRead(p.label, p.value, p.note ?? "")}
      table={{ caption: C.tableLabel(C.daysHeading), labelColumn: C.dayCol, valueColumn: C.movesCol }}
    />
  );
}

/** The plot's size in its own units; the SVG stretches to the column's width. */
function PostLine({ week }: { week: WeekReviewWeek }) {
  return (
    <LineChart
      heading={week.postHeading}
      headingId="ewr-post"
      subject={week.postTitle}
      subjectMeta={C.postMeta}
      subjectHref={`${sectionHref("library")}&open=post-attribution`}
      subjectLink={C.postOpen}
      lead={week.postLead}
      points={week.postViews.map((p) => ({ label: p.day, short: p.short, value: p.views }))}
      readout={(p) => C.postRead(p.label, fmt(p.value))}
      facts={week.postFacts}
      table={{ caption: C.tableLabel(week.postHeading), labelColumn: C.dayCol, valueColumn: C.viewsCol }}
      format={fmt}
    />
  );
}

/** Download, Copy and Share, and a polite line saying what happened. */
function Tools({ week }: { week: WeekReviewWeek }) {
  const [said, setSaid] = useState("");
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function say(text: string) {
    setSaid(text);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setSaid(""), 4000);
  }
  function copy(text = C.copied) {
    void navigator.clipboard?.writeText(reviewText(week)).catch(() => undefined);
    say(text);
  }
  function share() {
    if (typeof navigator.share === "function") {
      navigator.share({ title: week.heading, text: reviewText(week) }).catch(() => undefined);
      return;
    }
    copy(C.shareCopied);
  }
  function download() {
    const url = URL.createObjectURL(new Blob([reviewText(week)], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `ExecEngine - ${week.heading} (${week.dates}).txt`;
    a.click();
    URL.revokeObjectURL(url);
    say(C.downloaded);
  }
  return (
    <div className="ewr__tools">
      <Button variant="secondary" size="sm" onClick={download}>
        <Icon name="download" size={16} />
        {C.download}
      </Button>
      <Button variant="secondary" size="sm" onClick={() => copy()}>
        <Icon name="copy" size={16} />
        {C.copy}
      </Button>
      <Button variant="secondary" size="sm" onClick={share}>
        <Icon name="share" size={16} />
        {C.share}
      </Button>
      <output className="ewr__tools-said" aria-live="polite">
        {said}
      </output>
    </div>
  );
}

export function WeekReview({ open, onClose, week = WEEK_1 }: { open: boolean; onClose: () => void; week?: WeekReviewWeek }) {
  return (
    <Sheet open={open} onClose={onClose} label={week.heading} size="full" className="ewr">
      {open ? (
        <>
          <div className="ehome-takeover__bar">
            <CloseButton className="ehome-sheet__close" label={C.close} onClick={onClose} />
          </div>
          <div className="ehome-takeover__body ewr__body">
            <header className="ewr__head">
              <h2 className="ehome-takeover__title">{week.heading}</h2>
              <p className="ehome-takeover__desc">{week.dates}</p>
              <Tools week={week} />
            </header>

            {/* Her number for the week in a navy band on the web, under the title (14 Dec). */}
            <div className="ewr__top">
            <p className="ewr__hero">
              <span className="ewr__hero-value">{week.hero.value}</span>
              <span className="ewr__hero-label">{week.hero.label}</span>
              <span className="ewr__hero-sub">{week.hero.sub}</span>
            </p>
            </div>

            {/* Her progress and the idea for next week, side by side on the web, under
                the headline as the week's overview, before the numbers that back it up (14 Dec). */}
            <div className="ewr__notes">
            <section className="ewr__note ewr__note--progress" aria-labelledby="ewr-progress">
              <h3 className="ehome__eyebrow" id="ewr-progress">
                <Icon name="star" size={16} />
                {C.affirmationLabel}
              </h3>
              <p>{week.affirmation}</p>
            </section>

            <section className="ewr__note" aria-labelledby="ewr-idea">
              <h3 className="ehome__eyebrow" id="ewr-idea">
                <Icon name="lightbulb" size={16} />
                {C.ideaLabel}
              </h3>
              <p>{week.idea}</p>
              <Link className="btn btn--primary btn--sm ewr__note-go" href={workshopHref({ target: "LinkedIn post", from: "home" })}>
                {week.ideaAction}
              </Link>
            </section>
            </div>

            <section className="ewr__made" aria-labelledby="ewr-made">
              <h3 className="ewr__chart-title" id="ewr-made">
                {C.madeHeading}
              </h3>
              <ul className="ewr-tiles list-gap--tight">
                {week.made.map((m) => (
                  <li key={m.label} className="ewr-tiles__tile">
                    <Icon name={m.icon} size={16} />
                    <span className="ewr-tiles__value">{m.value}</span>
                    <span className="ewr-tiles__label">{m.label}</span>
                  </li>
                ))}
              </ul>
            </section>

            <div className="ewr__charts">
              <DayBars week={week} />
              <PostLine week={week} />
            </div>

          </div>
        </>
      ) : null}
    </Sheet>
  );
}
