import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { STATUS_LABELS, archivedLabel, type Status } from "@/lib/manifest";

/** `when` is a date or time in sentence case ("Oct 6", "This week"). */
export type BadgeTone = "neutral" | "when" | Status;

export interface BadgeProps {
  tone?: BadgeTone;
  children: ReactNode;
  /** Prefix read by screen readers only, e.g. "Status:". */
  srPrefix?: string;
  /** An icon before the word, such as Top Move's star or a pick's kind. */
  icon?: IconName;
  className?: string;
}

/** Small status or metadata label. Colour is never the only cue — the word is
 *  always present — so status stays legible when the palette changes. */
export function Badge({ tone = "neutral", children, srPrefix, icon, className }: BadgeProps) {
  const classes = ["badge", `badge--${tone}`, className].filter(Boolean).join(" ");
  return (
    <span className={classes}>
      {srPrefix ? <span className="u-visually-hidden">{srPrefix} </span> : null}
      {icon ? <Icon name={icon} size={14} /> : null}
      {children}
    </span>
  );
}

/** Convenience wrapper for the draft / in-review / approved badge. */
export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge tone={status} srPrefix="Status:">
      {STATUS_LABELS[status]}
    </Badge>
  );
}

/** Archived beside the status, never in place of it, so an approved page still
 *  says it was approved. `on` is the ISO date it was archived; without one,
 *  it is current and nothing shows. */
export function ArchivedBadge({ on }: { on?: string }) {
  return on ? <Badge>{archivedLabel(on)}</Badge> : null;
}

export default Badge;
