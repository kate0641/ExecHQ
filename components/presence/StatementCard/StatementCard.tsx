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
  /** Said when the role she is aiming for was suggested, not typed. */
  suggested?: string;
  /** Edit under her sentence instead of beside the heading: the centred header on the phone. */
  editBelow?: boolean;
  /** Catalogue only: shows Edit in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
}

/**
 * Her Positioning Statement, on a navy card at the top of Presence: her sentence, then her role
 * today, an arrow, and the role she is aiming for. Edit opens the statement to change.
 */
export function StatementCard({ heading, headingId, editLabel, onEdit, statement, today, headed, roadLabels, suggested, editBelow, demo }: StatementCardProps) {
  const edit = (
    <button type="button" className={["link link--standalone north-star__edit", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} onClick={onEdit}>
      {editLabel}
      <span className="u-visually-hidden"> {heading}</span>
    </button>
  );
  return (
    <section className={`who-box who-box--navy north-star${editBelow ? " north-star--edit-below" : ""}`} aria-labelledby={headingId}>
      <div className="north-star__top">
        <h3 className="who-box__heading" id={headingId}>
          {heading}
        </h3>
        {editBelow ? null : edit}
      </div>
      {statement ? (
        // Each sentence on its own line, with a paragraph's gap between: where she is, then where she's going.
        <p className="ns-statement">
          {statementLines(statement).map((line, i) => (
            <span key={i} className={line.ahead ? "ns-statement__line ns-statement__line--ahead" : "ns-statement__line"}>
              {line.text}
            </span>
          ))}
        </p>
      ) : null}
      {editBelow ? edit : null}
      <StatementArrow today={today} headed={headed} labels={roadLabels} />
      {suggested ? (
        <p className="who-box__detail who-box__suggested">
          <Icon name="spark" size={16} />
          {suggested}
        </p>
      ) : null}
    </section>
  );
}

/**
 * Her statement, a sentence to a line. Where she is now comes first; from "Now I'm ready…" on (or,
 * without it, the last sentence, or the only one) she looks ahead, and those lines take the highlight.
 */
function statementLines(statement: string) {
  const lines = statement.split(/(?<=[.!?…”])\s+(?=[A-Z“‘"])/);
  const now = lines.findIndex((line) => /^Now\b/.test(line));
  // One sentence alone is where she wants to go, so it takes the highlight.
  const from = now > 0 ? now : lines.length - 1;
  return lines.map((text, i) => ({ text, ahead: i >= from }));
}

interface StatementArrowProps {
  /** Her role today; empty until she has said it. */
  today: string;
  /** The role she is aiming for; empty until she has said it. */
  headed: string;
  labels: { today: string; headed: string; noToday: string; noHeaded: string };
}

/** Her role today with a pin (where she is), an arrow, and the role she is aiming for with a flag
 *  (where she wants to go), both in white. Today comes first, read aloud too. */
function StatementArrow({ today, headed, labels }: StatementArrowProps) {
  return (
    <div className="ns-arrow">
      <p className="north-star__end">
        <span className="who-box__label">{labels.today}</span>
        <span className="north-star__role">
          <Icon name="pin" size={16} />
          {today || labels.noToday}
        </span>
      </p>
      <span className="ns-arrow__icon" aria-hidden="true">
        <Icon name="arrow-right" size={24} />
      </span>
      <p className="north-star__end north-star__end--to">
        <span className="who-box__label">{labels.headed}</span>
        {headed ? (
          <span className="north-star__role north-star__role--to">
            <Icon name="flag" size={16} />
            {headed}
          </span>
        ) : (
          <span className="who-box__detail">{labels.noHeaded}</span>
        )}
      </p>
    </div>
  );
}
