import type { ReactNode } from "react";
import { Disc } from "@/components/primitives/Disc";

export interface SidePanelSection {
  /** Its heading's id, so the page can point at it. */
  id: string;
  heading: string;
  /** How many there are, beside the heading. Left out, no count shows. */
  count?: number;
  /** What it lists. */
  children: ReactNode;
  /** A link under the list, such as View all. */
  footer?: ReactNode;
}

export interface SidePanelProps {
  sections: readonly SidePanelSection[];
  className?: string;
}

/**
 * A narrow panel beside the page's main column, holding short lists one under another, each under
 * its own heading with a count: on the desktop's Home, her Upcoming deadlines and what is Awaiting
 * Feedback. Each list keeps its own rows and buttons; the panel only gathers them, so they read as
 * one place to check rather than more boxes down the page.
 */
export function SidePanel({ sections, className }: SidePanelProps) {
  return (
    <div className={["side-panel", className].filter(Boolean).join(" ")}>
      {sections.map((s) => (
        <section key={s.id} className="side-panel__section" aria-labelledby={s.id}>
          <h2 className="side-panel__heading" id={s.id}>
            {s.heading}
            {s.count !== undefined ? <Disc count={s.count} /> : null}
          </h2>
          <div className="side-panel__body">{s.children}</div>
          {s.footer ? <div className="side-panel__footer">{s.footer}</div> : null}
        </section>
      ))}
    </div>
  );
}

export default SidePanel;
