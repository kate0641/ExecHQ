"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/primitives/Icon";
import { WELCOME_COPY as C, type WelcomePart } from "@/mock/eric";

/* The welcome is a first-run card, like a tutorial (Kate 3 Dec). It shows on her first few visits,
   until she closes it, and then not again. Kept in the browser: whether she closed it, and how many
   visits it has had. The server, and the first paint, take it as hidden, so someone who closed it
   never sees it flash back. */
const KEY = "exechq.eric-welcome";
/** How many visits it shows on before it stops by itself. */
const VISITS = 3;
const listeners = new Set<() => void>();
let cached: boolean | null = null;

/** Read once a page load: whether to show it, counting this visit. */
function read(): boolean {
  try {
    const stored = window.localStorage.getItem(KEY);
    if (stored === "closed") return false;
    const seen = Number(stored) || 0;
    if (seen >= VISITS) return false;
    window.localStorage.setItem(KEY, String(seen + 1));
    return true;
  } catch {
    return true;
  }
}

function write(show: boolean) {
  cached = show;
  try {
    if (show) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, "closed");
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** Whether the welcome shows, and close. */
export function useWelcome(): [boolean, () => void] {
  const show = useSyncExternalStore(
    subscribe,
    () => (cached ??= read()),
    () => false
  );
  return [show, () => write(false)];
}

/** Profile's Show it again: back on Insights & Opportunities, counted from the start. */
export const showWelcomeAgain = () => write(true);

export const WELCOME_HEADING = "eric-welcome-heading";

/**
 * What ExecEngine is, in Eric's words (2 Dec), above Insights & Opportunities on her first visits.
 * Each line of the list opens what it describes; Close hides it for good.
 */
export function Welcome({ onOpen, onClose }: { onOpen: (part: WelcomePart) => void; onClose: () => void }) {
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <button type="button" className="eric-welcome__close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{C.close}</span>
      </button>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {C.heading}
      </h2>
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
