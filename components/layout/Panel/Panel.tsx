import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

/** default: a titled surface. inverse: all navy. strip: the title in a slim navy strip over a white
 *  body, the card Presence's Who you are repeats as a set. band: the title on the Subheading role with its icon
 *  at the left, in a light-blue band across the top of a white card: a note from ExecEngine, such as
 *  Week in review's progress and idea. */
export type PanelTone = "default" | "inverse" | "strip" | "band";
export type HeadingLevel = 2 | 3 | 4;

export interface PanelProps {
  title?: string;
  /** Keeps heading order correct on whatever page the panel lands on. */
  headingLevel?: HeadingLevel;
  /** The heading's id, for the section's name and for focus to return to. */
  headingId?: string;
  /** Beside the title, at the right: Edit, as a text link. */
  action?: ReactNode;
  tone?: PanelTone;
  /** Before the title, in the band. */
  icon?: IconName;
  className?: string;
  children?: ReactNode;
}

/**
 * A titled surface. The generic container the rest of the prototype composes
 * with: cards, hub sections, catalogue panes and placeholder states.
 */
export function Panel({ title, headingLevel = 2, headingId, action, tone = "default", icon, className, children }: PanelProps) {
  const Heading = `h${headingLevel}` as const;
  const classes = ["panel", `panel--${tone}`, tone === "inverse" ? "u-on-inverse" : null, className].filter(Boolean).join(" ");
  const heading = title ? (
    <Heading className="panel__title" id={headingId}>
      {icon ? <Icon name={icon} size={16} /> : null}
      {title}
    </Heading>
  ) : null;

  return (
    <section className={classes} aria-labelledby={title ? headingId : undefined}>
      {action || tone === "strip" || tone === "band" ? (
        <div className={["panel__head", tone === "strip" ? "u-on-inverse" : null].filter(Boolean).join(" ")}>
          {heading}
          {action}
        </div>
      ) : (
        heading
      )}
      {children ? <div className="panel__body">{children}</div> : null}
    </section>
  );
}

export default Panel;
