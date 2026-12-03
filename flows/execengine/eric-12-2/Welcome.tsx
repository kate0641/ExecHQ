"use client";

import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { ALERT_COPY, CHECK_IN_COPY, ERIC_TABS, WELCOME_COPY as C, type EricAlertKind, type EricTabId } from "@/mock/eric";

export const WELCOME_HEADING = "eric-welcome-heading";

/** What the box leads with on a visit after her first: its kind, what it says, what she can do. */
export interface TopAlert {
  kind: EricAlertKind;
  text: string;
  actions: { label: string; name?: string; primary?: boolean; onClick: () => void }[];
}

/** The parts the welcome links to: every tab but Profile, in the rail's order. */
const PARTS = ERIC_TABS.filter((tab) => tab.id !== "profile");

/**
 * The box at the top of Insights & Opportunities, on every visit, with what that visit brings
 * (Kate 3 Dec). On her first, what ExecEngine is, in Eric's words (2 Dec), with one row of links to
 * each part of it. After that, what is new since she was last here. Close hides it until her next
 * visit.
 */
export function Welcome({
  visit,
  alert,
  onOpen,
  onClose,
}: {
  visit: number;
  alert: TopAlert | null;
  onOpen: (part: EricTabId) => void;
  onClose: () => void;
}) {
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
      {first ? (
        <>
          <p className="eric-welcome__body">{C.body}</p>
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
        </>
      ) : (
        <>
          {alert ? (
            <section className="eric-alert" aria-labelledby="eric-alert-label">
              <span className="eric-alert__icon" aria-hidden="true">
                <Icon name={ALERT_COPY.icon[alert.kind]} size={20} />
              </span>
              <div className="eric-alert__body">
                <h3 className="eric-alert__label" id="eric-alert-label">
                  {ALERT_COPY.label[alert.kind]}
                </h3>
                <p className="eric-alert__text">{alert.text}</p>
              </div>
              <div className="eric-alert__actions">
                {alert.actions.map((a) => (
                  <Button key={a.label} variant={a.primary ? "primary" : "secondary"} size="sm" onClick={a.onClick}>
                    {a.label}
                    {a.name ? <span className="u-visually-hidden">{a.name.slice(a.label.length)}</span> : null}
                  </Button>
                ))}
              </div>
            </section>
          ) : null}
          <p className="eric-welcome__body eric-welcome__soon">{C.back.movesSoon}</p>
        </>
      )}
    </section>
  );
}

export const CHECK_IN_HEADING = "eric-check-in-heading";

/** The weekly check-in, a modal over the page she is on. Only its frame so far. */
export function CheckIn({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      label={CHECK_IN_COPY.label}
      className="sheet--modal eric-check-in"
      // The alert that opened it has given way to the next one: focus goes to that one's button,
      // else the box's Close.
      returnFocusTo={() =>
        document.querySelector<HTMLElement>(".eric-alert__actions button") ?? document.querySelector<HTMLElement>(".eric-welcome__close")
      }
    >
      <button type="button" className="lite-modal__close" title={CHECK_IN_COPY.close} onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{CHECK_IN_COPY.close}</span>
      </button>
      <p className="t-eyebrow">{CHECK_IN_COPY.kicker}</p>
      <h2 className="lite-modal__title" id={CHECK_IN_HEADING} tabIndex={-1}>
        {CHECK_IN_COPY.title}
      </h2>
      <p className="eric-check-in__soon">{CHECK_IN_COPY.soon}</p>
    </Sheet>
  );
}
