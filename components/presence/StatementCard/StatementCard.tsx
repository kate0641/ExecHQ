"use client";

import { Disc } from "@/components/primitives/Disc";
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
  /** Catalogue only: shows Edit in a state a static page can't reach. */
  demo?: "hover" | "focus" | "active";
}

/**
 * Her Positioning Statement, on a navy card at the top of Presence: her sentence, then her role
 * today, an arrow, and the role she is aiming for. Edit opens the statement to change.
 */
export function StatementCard({ heading, headingId, editLabel, onEdit, statement, today, headed, roadLabels, suggested, demo }: StatementCardProps) {
  const edit = (
    <button type="button" className={["link link--standalone north-star__edit", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} onClick={onEdit}>
      {editLabel}
      <span className="u-visually-hidden"> {heading}</span>
    </button>
  );
  return (
    <section className="who-box who-box--navy north-star" aria-labelledby={headingId}>
      <div className="north-star__top">
        <h3 className="who-box__heading" id={headingId}>
          {heading}
        </h3>
        {edit}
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
      <StatementArrow today={today} headed={headed} labels={roadLabels} suggested={suggested} />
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
  /** Said under the role she is aiming for when ExecEngine suggested it: a plain caption, as a field's
   *  hint, beside what it is about (14 Dec; it was a spark note at the card's foot). */
  suggested?: string;
}

/** Her role today, an arrow, and the role she is aiming for, both in white. The pin (where she is)
 *  and the flag (where she wants to go) each sit in the library's gradient disc, the label and the
 *  role to its right, left-aligned (14 Dec). Today comes first, read aloud too. */
function StatementArrow({ today, headed, labels, suggested }: StatementArrowProps) {
  return (
    <div className="ns-arrow">
      <p className="north-star__end">
        <Disc tone="secondary" icon="pin" className="north-star__disc" />
        <span className="north-star__words">
          <span className="who-box__label north-star__label">{labels.today}</span>
          <span className="north-star__role">{today || labels.noToday}</span>
        </span>
      </p>
      <span className="ns-arrow__icon" aria-hidden="true">
        <Icon name="arrow-right" size={24} />
      </span>
      <p className="north-star__end north-star__end--to">
        <Disc tone="secondary" icon="flag" className="north-star__disc" />
        <span className="north-star__words">
          <span className="who-box__label north-star__label">{labels.headed}</span>
          {headed ? (
            <span className="north-star__role north-star__role--to">{headed}</span>
          ) : (
            <span className="who-box__detail">{labels.noHeaded}</span>
          )}
          {headed && suggested ? <span className="who-box__detail north-star__suggested">{suggested}</span> : null}
        </span>
      </p>
    </div>
  );
}
