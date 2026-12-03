"use client";

import { useSyncExternalStore } from "react";
import { Icon } from "@/components/primitives/Icon";
import { WELCOME_COPY as C, type WelcomePart } from "@/mock/eric";

/* Whether she has closed the welcome, kept in the browser so it stays closed. The server, and the
   first paint, take it as closed, so someone who closed it never sees it flash back. */
const KEY = "exechq.eric-welcome";
const listeners = new Set<() => void>();
let cached: boolean | null = null;

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "closed";
  } catch {
    return true;
  }
}

function setOpen(open: boolean) {
  cached = open;
  try {
    if (open) window.localStorage.removeItem(KEY);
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

export function useWelcome(): [boolean, (open: boolean) => void] {
  const open = useSyncExternalStore(
    subscribe,
    () => (cached ??= read()),
    () => false
  );
  return [open, setOpen];
}

export const WELCOME_HEADING = "eric-welcome-heading";

/**
 * What ExecEngine is, in Eric's words (2 Dec), at the top of Presence the first time she arrives.
 * Each line of the list opens what it describes; Close hides it for good, and How ExecEngine works
 * at the foot of the rail brings it back.
 */
export function Welcome({ onOpen, onClose }: { onOpen: (part: WelcomePart) => void; onClose: () => void }) {
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <button type="button" className="eric-welcome__close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{C.close}</span>
      </button>
      <h3 className="eric-welcome__heading" id={WELCOME_HEADING} tabIndex={-1}>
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
