"use client";

import { Icon } from "@/components/primitives/Icon";
import { WELCOME_COPY as C, type WelcomePart } from "@/mock/eric";

export const WELCOME_HEADING = "eric-welcome-heading";

/**
 * What ExecEngine is, in Eric's words (2 Dec), always at the top of Presence: it can't be closed.
 * Each line of the list opens what it describes.
 */
export function Welcome({ onOpen }: { onOpen: (part: WelcomePart) => void }) {
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <h3 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {C.heading}
      </h3>
      <p className="eric-welcome__body">{C.body}</p>
      <p className="eric-welcome__lead">{C.lead}</p>
      <ul className="eric-welcome__parts">
        {C.parts.map((part) => (
          <li key={part.id}>
            <button type="button" className="eric-welcome__part" onClick={() => onOpen(part.id)}>
              <span className="eric-welcome__icon" aria-hidden="true">
                <Icon name={part.icon} size={20} />
              </span>
              <span>
                <b className="eric-welcome__name">{part.before}</b>
                {part.after}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <p className="eric-welcome__closing">{C.closing}</p>
    </section>
  );
}
