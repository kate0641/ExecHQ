"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/primitives/Button";
import { Disc } from "@/components/primitives/Disc";
import { Icon } from "@/components/primitives/Icon";
import { Panel } from "@/components/layout/Panel";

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
  /** The arrows' names for screen readers: "Earlier week, Week 1", "Later week, Week 3". */
  earlier: (week: string) => string;
  later: (week: string) => string;
}

export interface PastWeeksProps {
  headingId: string;
  labels: PastWeeksLabels;
  /** Newest first. Weeks with nothing to show are left out by the page. */
  weeks: readonly PastWeek[];
  /** Catalogue only: which week shows first (0 is the newest), or the first button in a state a
   *  static page can't hold. */
  startAt?: number;
  demo?: "hover" | "focus" | "active";
  className?: string;
}

const ICONS = { review: "chart-bar", "check-in": "message" } as const;

/**
 * Her past weeks on Presence, so nothing from Home goes away when its day has passed: each week's
 * week in review, and its weekly check-in if she hasn't had it yet. One week at a time, so the
 * card never grows: the week's name and dates sit between two arrows, earlier on the left and
 * later on the right, and it opens on the newest. Each item opens what it did on Home.
 */
export function PastWeeks({ headingId, labels, weeks, startAt = 0, demo, className }: PastWeeksProps) {
  const [at, setAt] = useState(Math.min(startAt, Math.max(0, weeks.length - 1)));
  const earlierButton = useRef<HTMLButtonElement>(null);
  const laterButton = useRef<HTMLButtonElement>(null);
  // Reaching either end turns that arrow off, so focus moves to the other rather than being lost.
  // Once drawn, because the other arrow was off a moment before.
  const refocus = useRef<"earlier" | "later" | null>(null);
  useEffect(() => {
    if (!refocus.current) return;
    (refocus.current === "later" ? laterButton : earlierButton).current?.focus();
    refocus.current = null;
  }, [at]);
  const shown = Math.min(at, weeks.length - 1);
  const week = weeks[shown];
  if (!week) return null;
  // Newest first, so earlier is further along the list.
  const earlier = weeks[shown + 1];
  const later = weeks[shown - 1];
  const go = (to: number) => {
    setAt(to);
    if (to === weeks.length - 1) refocus.current = "later";
    else if (to === 0) refocus.current = "earlier";
  };
  return (
    // The library's strip card (14 Dec), as the cards beside it: the title on the navy head, the
    // week's strip in the band's light blue under the line that says what it keeps.
    <Panel tone="strip" title={labels.heading} headingLevel={4} headingId={headingId} className={["past-weeks", className].filter(Boolean).join(" ")}>
      <p className="past-weeks__lede">{labels.lede}</p>
      <div className="past-weeks__pager">
        {weeks.length > 1 ? (
          <Button variant="secondary" size="sm" ref={earlierButton} className="past-weeks__arrow" aria-label={earlier ? labels.earlier(earlier.name) : labels.earlier("")} disabled={!earlier} onClick={() => go(shown + 1)}>
            <Icon name="chevron-left" size={16} />
          </Button>
        ) : null}
        <h5 className="past-weeks__week-name" aria-live="polite">
          {week.name}
          <span className="past-weeks__dates">{week.dates}</span>
        </h5>
        {weeks.length > 1 ? (
          <Button variant="secondary" size="sm" ref={laterButton} className="past-weeks__arrow" aria-label={later ? labels.later(later.name) : labels.later("")} disabled={!later} onClick={() => go(shown - 1)}>
            <Icon name="chevron" size={16} />
          </Button>
        ) : null}
      </div>
      <ul className="past-weeks__items">
        {week.items.map((item, i) => (
          <li key={item.kind} className={`past-weeks__item past-weeks__item--${item.kind}`}>
            {/* A kind of item: the library's secondary Disc (14 Dec; was a pale blue circle). */}
            <Disc tone="secondary" icon={ICONS[item.kind]} className="past-weeks__icon" />
            <span className="past-weeks__text">
              <span className="past-weeks__title">{item.title}</span>
              <span className="past-weeks__detail">{item.detail}</span>
            </span>
            <Button
              variant={item.kind === "check-in" ? "primary" : "secondary"}
              size="sm"
              className={["past-weeks__action", demo && i === 0 ? `is-${demo}` : null].filter(Boolean).join(" ")}
              aria-label={item.actionName}
              aria-haspopup="dialog"
              onClick={item.onClick}
            >
              {item.action}
            </Button>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export default PastWeeks;
