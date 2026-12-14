"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Disc } from "@/components/primitives/Disc";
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
  onDismiss: () => void;
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus";
  className?: string;
}

/**
 * A small note at the top of a page, in the page rather than over it: an icon, a line in bold,
 * maybe a line under it, one link and an X. It stays until she closes it or follows the link. It
 * never takes focus; it is announced politely, so she can carry on with what she was doing. In
 * place of pop-ups for a draft saved and a win to add.
 */
export function PageNote({ tone, icon, title, body, action, dismissLabel, onDismiss, demo, className }: PageNoteProps) {
  // Filled a moment after it appears, so the announcement fires.
  const [said, setSaid] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setSaid(true), 100);
    return () => window.clearTimeout(t);
  }, []);
  const linkClass = ["link", "page-note__action", demo ? `is-${demo}` : null].filter(Boolean).join(" ");
  return (
    <div className={["page-note", `page-note--${tone}`, body ? null : "page-note--one-line", className].filter(Boolean).join(" ")}>
      <output className="u-visually-hidden">{said ? [title, body].filter(Boolean).join(". ") : ""}</output>
      {/* The win's star sits in the secondary disc; the other tones keep a bare icon. */}
      {tone === "win" ? (
        <Disc tone="secondary" icon={icon} className="page-note__disc" />
      ) : (
        <span className="page-note__icon" aria-hidden="true">
          <Icon name={icon} size={20} />
        </span>
      )}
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
      <button type="button" className="page-note__dismiss" onClick={onDismiss}>
        <Icon name="close" size={16} />
        <span className="u-visually-hidden">{dismissLabel}</span>
      </button>
    </div>
  );
}

export default PageNote;
