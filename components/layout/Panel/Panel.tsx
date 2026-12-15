import type { ReactNode, Ref } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

/** default: a titled surface. inverse: all navy. strip: the title in a slim navy strip over a white
 *  body, the card Presence's Who you are repeats as a set. band: the strip exactly, in light
 *  blue with the title in ink: a note from ExecEngine, such as Week in review's progress and idea. */
export type PanelTone = "default" | "inverse" | "strip" | "band";
export type HeadingLevel = 2 | 3 | 4;

export interface PanelProps {
  title?: string;
  /** Keeps heading order correct on whatever page the panel lands on. */
  headingLevel?: HeadingLevel;
  /** The heading's id, for the section's name and for focus to return to. */
  headingId?: string;
  /** An icon before the title, optional (14 Dec): it tells apart cards that sit together, such as
   *  Week in review's Your progress and One idea. Decoration: the title names the card. */
  icon?: IconName;
  /** Beside the title, at the right: Edit, as a text link. With eyebrow or lead, under them. */
  action?: ReactNode;
  /** Strip only, optional (16 Dec): a line above the title, such as the kind's label row. With it
   *  or a lead, the head stacks: eyebrow, title, lead, then the action. */
  eyebrow?: ReactNode;
  /** Strip only, optional (16 Dec): a line under the title, such as a deadline. */
  lead?: ReactNode;
  /** Large: the title at 22 (Title small), for a panel that names what the whole page works on,
   *  such as the opportunity at the head of Workshop's builder (16 Dec). */
  titleSize?: "default" | "large";
  ref?: Ref<HTMLElement>;
  tone?: PanelTone;
  className?: string;
  children?: ReactNode;
}

/**
 * A titled surface. The generic container the rest of the prototype composes
 * with: cards, hub sections, catalogue panes and placeholder states.
 */
export function Panel({ title, headingLevel = 2, headingId, icon, action, eyebrow, lead, titleSize = "default", ref, tone = "default", className, children }: PanelProps) {
  const stacked = Boolean(eyebrow || lead);
  const Heading = `h${headingLevel}` as const;
  const classes = ["panel", `panel--${tone}`, tone === "inverse" ? "u-on-inverse" : null, className].filter(Boolean).join(" ");
  const heading = title ? (
    <Heading className={["panel__title", icon ? "panel__title--icon" : null, titleSize === "large" ? "panel__title--large" : null].filter(Boolean).join(" ")} id={headingId}>
      {icon ? <Icon name={icon} size={20} /> : null}
      {title}
    </Heading>
  ) : null;

  return (
    <section ref={ref} className={classes} aria-labelledby={title ? headingId : undefined}>
      {action || tone === "strip" || tone === "band" ? (
        <div className={["panel__head", tone === "strip" ? "u-on-inverse" : null, stacked ? "panel__head--stacked" : null].filter(Boolean).join(" ")}>
          {eyebrow ? <div className="panel__eyebrow">{eyebrow}</div> : null}
          {heading}
          {lead ? <p className="panel__lead">{lead}</p> : null}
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
