import { Icon, type IconName } from "@/components/primitives/Icon";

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
  /** Why it fits her: a green box under where it is from, as on the Insights cards. */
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
  /** The catalogue's way to show a state it cannot hold on its own. */
  demo?: "hover" | "focus" | "active";
  className?: string;
}

/** The tile's picture: what kind of thing it is. */
const TILE: Record<InsightMedium, IconName> = { read: "book", listen: "mic", watch: "video" };

/**
 * The insight of the day on Home: a light card in the family of Your Next Moves, not a dark band.
 * A tile says what it is (a read, a podcast or a talk), then the quote cut to two lines (four on the
 * phone, where the tile sits beside the label and the quote takes the full width), where it is
 * from, why it fits her in a green box as on the Insights cards, and Read it, Listen or Watch at
 * the card's bottom right, opening it in a new tab.
 */
export function InsightOfDay({ medium, quote, title, source, length, href, why, headingId, labels, demo, className }: InsightOfDayProps) {
  return (
    <section className={["insight-card", className].filter(Boolean).join(" ")} aria-labelledby={headingId}>
      <span className="insight-card__tile" aria-hidden="true">
        <Icon name={TILE[medium]} size={28} />
      </span>
      <div className="insight-card__body">
        <h2 className="insight-card__eyebrow" id={headingId}>
          <span className="insight-card__disc" aria-hidden="true">
            <Icon name="lightbulb" size={16} />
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
            className={["btn btn--strong btn--sm insight-card__take", demo ? `is-${demo}` : null].filter(Boolean).join(" ")}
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
