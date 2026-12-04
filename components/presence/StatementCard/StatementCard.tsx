"use client";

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
 * today, an arrow, and the role she is aiming for, then her latest step. Edit opens the statement
 * to change.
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
      <StatementArrow today={today} headed={headed} labels={roadLabels} />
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

interface StatementArrowProps {
  /** Her role today; empty until she has said it. */
  today: string;
  /** The role she is aiming for; empty until she has said it. */
  headed: string;
  labels: { today: string; headed: string; noToday: string; noHeaded: string };
}

/** Her role today, an arrow, and the role she is aiming for. Today comes first, read aloud too. */
function StatementArrow({ today, headed, labels }: StatementArrowProps) {
  return (
    <div className="ns-arrow">
      <p className="north-star__end">
        <span className="who-box__label">{labels.today}</span>
        <span className="north-star__role">{today || labels.noToday}</span>
      </p>
      <span className="ns-arrow__icon" aria-hidden="true">
        <Icon name="arrow-right" size={24} />
      </span>
      <p className="north-star__end north-star__end--to">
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
