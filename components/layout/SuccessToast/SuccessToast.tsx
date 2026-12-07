"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/primitives/Icon";

export interface SuccessToastProps {
  /** What just happened, as one line: "Added to your library". */
  message: string;
  /** Where to see it, when there is somewhere: "Open your library". */
  action?: { label: string; href: string; onClick?: () => void };
  /** The X's name for screen readers: "Dismiss". */
  dismissLabel: string;
  /** Called when it goes: by the X, or on its own once its time is up. */
  onDismiss: () => void;
  /** How long it stays, in ms, while nothing holds it. */
  duration?: number;
  /** For the catalogue: drawn in place, staying until closed. */
  inPlace?: boolean;
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus";
  className?: string;
}

/**
 * A green bar that drops in at the top of the screen she is looking at when something she did has
 * been kept: added to her library, added to Upcoming, saved to her drafts. A check, one line, maybe
 * a link to where it went, and an X. It goes on its own after a few seconds, sooner with the X;
 * while the pointer or focus is on it, it waits (WCAG 2.2.1). It never takes focus; it is announced
 * politely, so she can carry on with what she was doing. Good news to act on (a win) is PageNote's.
 */
export function SuccessToast({ message, action, dismissLabel, onDismiss, duration = 5000, inPlace = false, demo, className }: SuccessToastProps) {
  const anchor = useRef<HTMLSpanElement>(null);
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [held, setHeld] = useState(false);
  const [leaving, setLeaving] = useState(false);
  // Filled a moment after it appears, so the announcement fires.
  const [said, setSaid] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSaid(true), 100);
    return () => window.clearTimeout(t);
  }, []);
  const dismiss = useRef(onDismiss);
  useEffect(() => {
    dismiss.current = onDismiss;
  }, [onDismiss]);

  // Over the device screen it is shown on, so it stays in view however far she has scrolled.
  useEffect(() => {
    if (inPlace) return;
    setScreen(anchor.current?.closest<HTMLElement>(".device__screen") ?? document.body);
  }, [inPlace]);

  // Counts down only while nothing holds it; slides away for the last moment.
  useEffect(() => {
    if (inPlace || held) return;
    const fade = window.setTimeout(() => setLeaving(true), Math.max(0, duration - 250));
    const done = window.setTimeout(() => dismiss.current(), duration);
    return () => {
      window.clearTimeout(fade);
      window.clearTimeout(done);
      setLeaving(false);
    };
  }, [inPlace, held, duration]);

  const toast = (
    <div
      className={["success-toast", inPlace ? null : "success-toast--fly", leaving ? "is-leaving" : null, className].filter(Boolean).join(" ")}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setHeld(false);
      }}
    >
      <output className="u-visually-hidden">{said ? message : ""}</output>
      <span className="success-toast__icon" aria-hidden="true">
        <Icon name="check" size={16} />
      </span>
      <div className="success-toast__text">
        <p className="success-toast__message">{message}</p>
        {action ? (
          <Link className={["success-toast__action", demo ? `is-${demo}` : null].filter(Boolean).join(" ")} href={action.href} onClick={action.onClick}>
            {action.label}
          </Link>
        ) : null}
      </div>
      <button type="button" className="success-toast__dismiss" onClick={() => dismiss.current()}>
        <Icon name="close" size={18} />
        <span className="u-visually-hidden">{dismissLabel}</span>
      </button>
    </div>
  );

  if (inPlace) return toast;
  return (
    <>
      <span ref={anchor} hidden />
      {screen ? createPortal(toast, screen) : null}
    </>
  );
}

export default SuccessToast;
