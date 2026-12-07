"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "@/components/primitives/Icon";

export type PageNoteTone = "success" | "win";

export interface PageNoteProps {
  /** `success` for something done (a draft saved), `win` for good news to act on. */
  tone: PageNoteTone;
  icon: IconName;
  /** The note itself, in bold: "Draft saved". */
  title: string;
  /** A line under it, when it needs one. */
  body?: string;
  /** One link: where to go, or what to do about it. */
  action?: { label: string; href: string; onClick?: () => void } | { label: string; onClick: () => void; href?: undefined };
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
 * A note that flies in at the foot of the screen she is looking at, wherever she is on the page:
 * an icon, a line in bold, maybe a line under it, one link and an X. It goes on its own after a few
 * seconds, sooner with the X; while the pointer or focus is on it, it waits (WCAG 2.2.1). It never
 * takes focus; it is announced politely, so she can carry on with what she was doing. For a draft
 * saved and a win to add.
 */
export function PageNote({ tone, icon, title, body, action, dismissLabel, onDismiss, duration = 6000, inPlace = false, demo, className }: PageNoteProps) {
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

  const linkClass = ["link", "page-note__action", demo ? `is-${demo}` : null].filter(Boolean).join(" ");
  const note = (
    <div
      className={[
        "page-note",
        `page-note--${tone}`,
        body ? null : "page-note--one-line",
        inPlace ? null : "page-note--fly",
        leaving ? "is-leaving" : null,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node)) setHeld(false);
      }}
    >
      <output className="u-visually-hidden">{said ? [title, body].filter(Boolean).join(". ") : ""}</output>
      <span className="page-note__icon" aria-hidden="true">
        <Icon name={icon} size={20} />
      </span>
      <div className="page-note__text">
        <p className="page-note__title">{title}</p>
        {body ? <p className="page-note__body">{body}</p> : null}
        {action ? (
          action.href ? (
            <Link className={linkClass} href={action.href} onClick={action.onClick}>
              {action.label}
            </Link>
          ) : (
            <button type="button" className={linkClass} onClick={action.onClick}>
              {action.label}
            </button>
          )
        ) : null}
      </div>
      <button type="button" className="page-note__dismiss" onClick={() => dismiss.current()}>
        <Icon name="close" size={16} />
        <span className="u-visually-hidden">{dismissLabel}</span>
      </button>
    </div>
  );

  if (inPlace) return note;
  return (
    <>
      <span ref={anchor} hidden />
      {screen ? createPortal(note, screen) : null}
    </>
  );
}

export default PageNote;
