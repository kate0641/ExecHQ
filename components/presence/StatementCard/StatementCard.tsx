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
 * today and the role she is aiming for with a dotted road climbing between them, up and to the
 * right, and her latest step. Edit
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

/** The road, in a box this wide and tall: from her role today at the bottom left it climbs, in one
 *  easy rise and a second, to where she's headed at the top right. It only ever goes up and to the
 *  right. */
function road(w: number, h: number) {
  const edge = 4;
  const x0 = edge;
  const y0 = h - edge;
  const x1 = w - edge;
  const y1 = edge;
  const f = (n: number) => n.toFixed(1);
  // A shelf a little past halfway, where the first rise levels off before the second.
  const midX = w * 0.5;
  const midY = h * 0.55;
  return [
    `M ${f(x0)} ${f(y0)}`,
    `C ${f(w * 0.22)} ${f(y0)}, ${f(w * 0.3)} ${f(midY)}, ${f(midX)} ${f(midY)}`,
    `C ${f(w * 0.68)} ${f(midY)}, ${f(w * 0.75)} ${f(y1)}, ${f(x1)} ${f(y1)}`,
  ].join(" ");
}
