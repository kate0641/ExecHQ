"use client";

import { useState } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Icon } from "@/components/primitives/Icon";

export type PastWeekItemKind = "review" | "check-in";

export interface PastWeekItem {
  kind: PastWeekItemKind;
  /** "Your first week in review". */
  title: string;
  /** A line under it: what it holds, or that it hasn't been done. */
  detail: string;
  /** The button: "See your week", "Start my check-in". */
  action: string;
  /** The button's full name for screen readers, so two weeks' buttons differ. */
  actionName: string;
  onClick: () => void;
}

export interface PastWeek {
  id: string;
  /** "Week 1". */
  name: string;
  /** "Thu 3 – Tue 8 Dec". */
  dates: string;
  items: readonly PastWeekItem[];
}

export interface PastWeeksLabels {
  heading: string;
  /** A line under the heading saying what it keeps. */
  lede: string;
  /** "See more", and its full name: "See your 2 earlier weeks". */
  more: string;
  moreName: (n: number) => string;
  /** The modal's heading, and its close button's name. */
  moreHeading: string;
  close: string;
}

export interface PastWeeksProps {
  headingId: string;
  labels: PastWeeksLabels;
  /** Newest first. Weeks with nothing to show are left out by the page. */
  weeks: readonly PastWeek[];
  /** How many weeks show on the page; the rest open in a modal from See more. */
  shown?: number;
  /** Catalogue only: shows the first button in a state a static page can't hold, or the modal open in place. */
  demo?: "hover" | "focus" | "active" | "more-open";
  className?: string;
}

const ICONS = { review: "chart-bar", "check-in": "message" } as const;

function WeekList({ weeks, demo }: { weeks: readonly PastWeek[]; demo?: PastWeeksProps["demo"] }) {
  return (
    <ol className="past-weeks__weeks">
      {weeks.map((week, w) => (
        <li key={week.id} className="past-weeks__week">
          <h5 className="past-weeks__week-name">
            {week.name}
            <span className="past-weeks__dates">{week.dates}</span>
          </h5>
          <ul className="past-weeks__items">
            {week.items.map((item, i) => (
              <li key={item.kind} className={`past-weeks__item past-weeks__item--${item.kind}`}>
                <span className="past-weeks__icon" aria-hidden="true">
                  <Icon name={ICONS[item.kind]} size={20} />
                </span>
                <span className="past-weeks__text">
                  <span className="past-weeks__title">{item.title}</span>
                  <span className="past-weeks__detail">{item.detail}</span>
                </span>
                <Button
                  variant={item.kind === "check-in" ? "primary" : "secondary"}
                  size="sm"
                  className={["past-weeks__action", demo && demo !== "more-open" && w === 0 && i === 0 ? `is-${demo}` : null].filter(Boolean).join(" ")}
                  aria-label={item.actionName}
                  aria-haspopup="dialog"
                  onClick={item.onClick}
                >
                  {item.action}
                </Button>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

/**
 * Her past weeks on Presence, so nothing from Home goes away when its day has passed: each week's
 * week in review, and its weekly check-in if she hasn't had it yet.
 * Newest week first; the newest three show, and See more opens the rest in a modal. Each item
 * opens what it did on Home.
 */
export function PastWeeks({ headingId, labels, weeks, shown = 3, demo, className }: PastWeeksProps) {
  const [moreOpen, setMoreOpen] = useState(false);
  const first = weeks.slice(0, shown);
  const rest = weeks.slice(shown);
  return (
    <section className={["past-weeks", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <h4 className="past-weeks__heading" id={headingId}>
        {labels.heading}
      </h4>
      <p className="past-weeks__lede">{labels.lede}</p>
      <WeekList weeks={first} demo={demo} />
      {rest.length ? (
        <Button variant="secondary" size="sm" className="past-weeks__more" aria-label={labels.moreName(rest.length)} aria-haspopup="dialog" onClick={() => setMoreOpen(true)}>
          {labels.more}
        </Button>
      ) : null}
      {rest.length ? (
        <Sheet
          open={moreOpen || demo === "more-open"}
          inline={demo === "more-open"}
          onClose={() => setMoreOpen(false)}
          label={labels.moreHeading}
          size="modal"
          className="past-weeks-more"
          returnFocusTo={() => document.querySelector<HTMLElement>(".past-weeks__more")}
        >
          <div className="past-weeks-more__bar">
            <h4 className="past-weeks__heading" tabIndex={-1}>
              {labels.moreHeading}
            </h4>
            <CloseButton label={labels.close} onClick={() => setMoreOpen(false)} />
          </div>
          <div className="past-weeks past-weeks--in-modal">
            <WeekList weeks={rest} />
          </div>
        </Sheet>
      ) : null}
    </section>
  );
}

export default PastWeeks;
