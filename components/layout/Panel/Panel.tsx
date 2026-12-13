import type { ReactNode } from "react";

export type PanelTone = "default" | "sunken" | "inverse";
export type HeadingLevel = 2 | 3 | 4;

export interface PanelProps {
  title?: string;
  /** Keeps heading order correct on whatever page the panel lands on. */
  headingLevel?: HeadingLevel;
  tone?: PanelTone;
  className?: string;
  children?: ReactNode;
}

/**
 * A titled surface. The generic container the rest of the prototype composes
 * with: cards, hub sections, catalogue panes and placeholder states.
 */
export function Panel({
  title,
  headingLevel = 2,
  tone = "default",
  className,
  children,
}: PanelProps) {
  const Heading = `h${headingLevel}` as const;
  const classes = ["panel", `panel--${tone}`, tone === "inverse" ? "u-on-inverse" : null, className].filter(Boolean).join(" ");

  return (
    <section className={classes}>
      {title ? <Heading className="panel__title">{title}</Heading> : null}
      {children ? <div className="panel__body">{children}</div> : null}
    </section>
  );
}

export default Panel;
