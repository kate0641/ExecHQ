"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/primitives/Icon";

export interface StatementCardProps {
  /** "Your Positioning Statement". */
  heading: string;
  headingId: string;
  /** Edit, and what it edits for screen readers. */
  editLabel: string;
  onEdit: () => void;
  /** Her statement in her words; left out until she has said it. */
  statement?: string;
  today: string;
  headed: string;
  roadLabels: { today: string; headed: string; noToday: string; noHeaded: string };
  /** "Latest step:" and what it was. */
  latest: { label: string; text: string };
  /** Said when the role she is aiming for was suggested, not typed. */
  suggested?: string;
  /** Catalogue only: shows Edit in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
}

/**
 * Her Positioning Statement, on a navy card at the top of Presence: her sentence, then her role
 * today and the role she is aiming for with a dotted road between them, and her latest step. Edit
 * opens the statement to change.
 */
export function StatementCard({ heading, headingId, editLabel, onEdit, statement, today, headed, roadLabels, latest, suggested, demo }: StatementCardProps) {
  return (
    <section className="who-box who-box--navy north-star" aria-labelledby={headingId}>
      <div className="north-star__top">
        <h3 className="who-box__heading" id={headingId}>
          {heading}
        </h3>
        <button type="button" className={["link link--standalone", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} onClick={onEdit}>
          {editLabel}
          <span className="u-visually-hidden"> {heading}</span>
        </button>
      </div>
      {statement ? <p className="ns-statement">{statement}</p> : null}
      <StatementRoad today={today} headed={headed} labels={roadLabels} />
      <p className="north-star__latest">
        <b>{latest.label}</b> {latest.text}
      </p>
      {suggested ? (
        <p className="who-box__detail who-box__suggested">
          <Icon name="spark" size={16} />
          {suggested}
        </p>
      ) : null}
    </section>
  );
}

interface StatementRoadProps {
  /** Her role today; empty until she has said it. */
  today: string;
  /** The role she is aiming for; empty until she has said it. */
  headed: string;
  labels: { today: string; headed: string; noToday: string; noHeaded: string };
}

function StatementRoad({ today, headed, labels }: StatementRoadProps) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const mask = useId();

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.clientWidth));
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const height = Math.min(Math.max(width * 0.26, 112), 150);
  return (
    <div className="ns-road">
      <p className="north-star__end ns-road__end">
        <span className="who-box__label">{labels.today}</span>
        <span className="north-star__role">{today || labels.noToday}</span>
      </p>
      <div className="ns-road__path" ref={box} aria-hidden="true" style={{ height }}>
        {width ? (
          <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
            <mask id={mask} maskUnits="userSpaceOnUse">
              <path className="ns-road__reveal" d={road(width, height)} pathLength={1} />
            </mask>
            <path className="ns-road__dots" d={road(width, height)} mask={`url(#${mask})`} />
          </svg>
        ) : null}
      </div>
      <p className="north-star__end north-star__end--to ns-road__end">
        <span className="who-box__label">{labels.headed}</span>
        {headed ? (
          <span className="north-star__role north-star__role--to">{headed}</span>
        ) : (
          <span className="who-box__detail">{labels.noHeaded}</span>
        )}
      </p>
    </div>
  );
}

/** The road, in a box this wide and tall: from the top left it swoops down, climbs into one loop
 *  in the middle that crosses itself, like a bee in flight, and drifts on down to the bottom right. */
function road(w: number, h: number) {
  const edge = 4;
  const x0 = edge;
  const y0 = edge;
  const x1 = w - edge;
  const y1 = h - edge;
  const cx = w * 0.5;
  // Where the loop crosses itself, a little below the middle, and how wide and tall it is.
  const foot = h * 0.66;
  const ax = Math.max(w * 0.1, 30);
  const ay = h * 0.24;
  // The loop is one curve whose handles cross: in at its left foot heading up and right, out at
  // its right foot heading down and right. The road meets it along those headings, so it flows.
  const inX = cx - ax;
  const outX = cx + ax;
  const lead = 0.35;
  const f = (n: number) => n.toFixed(1);
  return [
    `M ${f(x0)} ${f(y0)}`,
    `C ${f(x0 + w * 0.25)} ${f(y0)}, ${f(inX - lead * 4 * ax)} ${f(foot + lead * 3 * ay)}, ${f(inX)} ${f(foot)}`,
    `C ${f(cx + 3 * ax)} ${f(foot - 3 * ay)}, ${f(cx - 3 * ax)} ${f(foot - 3 * ay)}, ${f(outX)} ${f(foot)}`,
    `C ${f(outX + lead * 4 * ax)} ${f(foot + lead * 3 * ay)}, ${f(x1 - w * 0.25)} ${f(y1)}, ${f(x1)} ${f(y1)}`,
  ].join(" ");
}
