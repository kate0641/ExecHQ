import { Icon } from "@/components/primitives/Icon";

export type InsightMedium = "read" | "listen" | "watch";

export interface InsightOfDayProps {
  medium: InsightMedium;
  quote: string;
  title: string;
  source: string;
  /** How long it runs, for a podcast or a talk. */
  length?: string;
  /** Where it is. Opens in a new tab. */
  href: string;
  /** Why it fits her: under a hairline at the foot (beside the quote, in its own column, when wide). */
  why?: { label: string; text: string };
  /** The heading's id, so the page can point at it. */
  headingId: string;
  labels: {
    eyebrow: string;
    /** The button: Read it, Listen or Watch. */
    take: string;
    /** The button's full name for screen readers: what it opens, and that it opens a new tab. */
    takeName: string;
  };
  /** stacked: centred, Read it under the quote, Why it fits at the foot (the phone and tablet).
   *  wide: the label, quote and Read it on the left, Why it fits in its own column (the desktop). */
  layout?: "stacked" | "wide";
  /** Inside a navy block that already carries the colour (Home's top on the phone): the card
   *  draws no surface or padding of its own. */
  inset?: boolean;
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/**
 * The insight of the day on Home, on navy (final 10 Dec): the lightbulb in the nav's dawn disc over
 * the label, the quote as the yellow headline, where it is from in white, Read it, Listen or Watch as
 * the one yellow button (opening it in a new tab), and why it fits her under a hairline. Stacked on
 * the phone and tablet, centred; wide on the desktop, with Why it fits in its own column.
 */
export function InsightOfDay({ quote, title, source, length, href, why, headingId, labels, layout = "stacked", inset = false, demo, className }: InsightOfDayProps) {
  return (
    <section
      className={["insight-card", layout === "wide" ? "insight-card--wide" : null, inset ? "insight-card--inset" : null, className].filter(Boolean).join(" ")}
      aria-labelledby={headingId}
    >
      <div className="insight-card__body">
        <h2 className="insight-card__eyebrow" id={headingId}>
          <span className="insight-card__disc" aria-hidden="true">
            <Icon name="lightbulb" size={20} />
          </span>
          {labels.eyebrow}
        </h2>
        <figure className="insight-card__quote">
          <blockquote>“{quote}”</blockquote>
          <figcaption>
            {title}, <cite>{source}</cite>
            {length ? ` · ${length}` : null}
          </figcaption>
        </figure>
        {why ? (
          <p className="insight-card__why">
            <b>{why.label}</b>
            {why.text}
          </p>
        ) : null}
        <div className="insight-card__actions">
          <a
            className={["btn btn--primary btn--sm insight-card__take", demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={labels.takeName}
          >
            {labels.take}
            <Icon name="external-link" size={14} />
          </a>
        </div>
      </div>
    </section>
  );
}

export default InsightOfDay;
