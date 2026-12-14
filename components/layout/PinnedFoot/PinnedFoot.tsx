import type { ReactNode } from "react";

export interface PinnedFootProps {
  /** always: pinned wherever it is. phone: pinned on the phone only, in flow on tablet and desktop.
   *  never: in flow (a page with a drawer, the cover). */
  pin?: "always" | "phone" | "never";
  /** The surface it fades from: the page, or navy (a navy pop-up). */
  surface?: "page" | "inverse";
  /** The bottom inset it carries while pinned: xl for a screen's foot, lg for a pop-up's. */
  inset?: "xl" | "lg";
  className?: string;
  children: ReactNode;
}

/**
 * The decision is never hidden. Where the content can be taller than the room (a 390px phone), the
 * main action pins to the foot of the scrolling area and the content scrolls softly under a fade of
 * the surface behind it. It carries the bottom inset itself, so the inset holds while content scrolls.
 */
export function PinnedFoot({ pin = "phone", surface = "page", inset = "xl", className, children }: PinnedFootProps) {
  const classes = ["pinned-foot", `pinned-foot--${pin}`, `pinned-foot--${surface}`, `pinned-foot--inset-${inset}`, className].filter(Boolean).join(" ");
  return <div className={classes}>{children}</div>;
}

export default PinnedFoot;
