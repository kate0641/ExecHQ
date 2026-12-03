"use client";

import { Icon } from "@/components/primitives/Icon";
import { ERIC_TABS, WELCOME_COPY as C, type EricTabId } from "@/mock/eric";

export const WELCOME_HEADING = "eric-welcome-heading";

/** The parts the welcome links to: every tab but Profile, in the rail's order. */
const PARTS = ERIC_TABS.filter((tab) => tab.id !== "profile");

/**
 * The box at the top of Insights & Opportunities, on every visit, with what that visit brings
 * (Kate 3 Dec). On her first, what ExecEngine is, in Eric's words (2 Dec), with one row of links to
 * each part of it. After that, what is new since she was last here. Close hides it until her next
 * visit.
 */
export function Welcome({ visit, onOpen, onClose }: { visit: number; onOpen: (part: EricTabId) => void; onClose: () => void }) {
  const first = visit <= 1;
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <button type="button" className="eric-welcome__close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{C.close}</span>
      </button>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {first ? C.heading : C.back.heading}
      </h2>
      <p className="eric-welcome__body">{first ? C.body : C.back.body}</p>
      {first ? (
      <ul className="eric-welcome__parts" aria-label={C.partsLabel}>
        {PARTS.map((part) => (
          <li key={part.id}>
            <button type="button" className="eric-welcome__part" onClick={() => onOpen(part.id)}>
              <Icon name={part.icon} size={18} className="eric-welcome__part-icon" />
              {part.label}
            </button>
          </li>
        ))}
      </ul>
      ) : null}
    </section>
  );
}
