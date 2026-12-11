import type { MouseEventHandler, ReactNode } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

export type ActionCardSize = "large" | "medium" | "compact";

export type ActionCardKind =
  | "read"
  | "pitch"
  | "post"
  | "attend"
  | "check-in"
  | "signals"
  | "deadline"
  | "follow-up"
  | "review"
  | "win";

export type ActionCardMatch = "strong" | "good" | "worth-a-look";

/** A detail line: its icon, what it is for screen readers, and the text. */
export interface ActionCardDetail {
  icon: IconName;
  label: string;
  text: string;
  /** The most urgent line, such as a close deadline: the one compact keeps. */
  urgent?: boolean;
}

export interface ActionCardProps {
  /** `li` in a list of cards, `article` on its own. */
  as?: "article" | "li";
  className?: string;
  /** Large: band and folder tab, 18 title, 44 button, shadow. Medium: dot and word, kind line,
   *  why it fits folded, 36 button. Compact: as medium, one detail line, no match, save or why. */
  size: ActionCardSize;
  /** Sets the label's default word, the dot and kind-line colour, and the band's stand-in colour. */
  kind: ActionCardKind;
  /** The type label. Defaults to the kind's name; "Top move" and the like override it. */
  label?: string;
  /** Large only: the band's icon. Defaults to the kind's own icon. */
  icon?: IconName;
  /** How well it fits, after the label in the notice colour. Off on compact. */
  match?: ActionCardMatch;
  /** "3 weeks left", after the label (and match) in the notice colour. */
  timeLeft?: string;
  /** The bookmark, on things from outside ExecEngine. Off on compact. */
  save?: { saved: boolean; label: string; onToggle?: () => void };
  title: string;
  headingLevel?: 3 | 4;
  /** Large only: sentences about the move, for ExecEngine's own moves (check-in, week in review). */
  body?: string;
  /** Up to three on large and medium; compact shows the first, the most urgent. */
  details?: readonly ActionCardDetail[];
  /** The reason it fits. Open on large, folded in the foot on medium, off on compact. */
  why?: string;
  /** The link at the foot's left: "More details", "Remove". On medium, "Why it fits" takes its place. */
  secondary?: ReactNode;
  /** The one main button, always yellow: 44 on large, 36 on medium and compact. */
  action: { label: string; href?: string; onClick?: MouseEventHandler; hasPopup?: boolean };
}

const KIND_NAME: Record<ActionCardKind, string> = {
  read: "Read",
  pitch: "Pitch",
  post: "Post",
  attend: "Attend",
  "check-in": "Weekly check-in",
  signals: "Signal Picture",
  deadline: "Deadline coming up",
  "follow-up": "Follow up",
  review: "Week in review",
  win: "Momentum",
};

const KIND_ICON: Record<ActionCardKind, IconName> = {
  read: "document",
  pitch: "calendar",
  post: "document",
  attend: "calendar",
  "check-in": "message",
  signals: "trend-up",
  deadline: "clock",
  "follow-up": "message",
  review: "chart-bar",
  win: "star",
};

const MATCH_LABEL: Record<ActionCardMatch, string> = {
  strong: "Strong match",
  good: "Good match",
  "worth-a-look": "Worth a look",
};

/**
 * One thing she can act on, at one of three sizes. The size decides the padding, the title size
 * and which parts are allowed; each card switches its parts on or off. The order never changes:
 * label, title, body or details, why it fits, foot. Smaller sizes drop parts; none move.
 */
export function ActionCard({
  as: Tag = "article",
  className,
  size,
  kind,
  label,
  icon,
  match,
  timeLeft,
  save,
  title,
  headingLevel = 3,
  body,
  details,
  why,
  secondary,
  action,
}: ActionCardProps) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const large = size === "large";
  const compact = size === "compact";

  // What each size allows: a setting a size doesn't allow is ignored.
  const shownMatch = compact ? undefined : match;
  const shownSave = compact ? undefined : save;
  const shownBody = large ? body : undefined;
  const keep = details?.find((d) => d.urgent) ?? details?.[0];
  const shownDetails = compact ? (keep ? [keep] : []) : details?.slice(0, 3);
  const whyOpen = large && why ? why : undefined;
  const whyFolded = size === "medium" && why ? why : undefined;

  const notices = [shownMatch ? MATCH_LABEL[shownMatch] : null, timeLeft].filter(Boolean);
  const labelRow = (
    <>
      <span className="action-card__type">{label ?? KIND_NAME[kind]}</span>
      {notices.map((n) => (
        <span key={n} className="action-card__notice">
          {n}
        </span>
      ))}
    </>
  );

  const saveButton = shownSave ? (
    <button
      type="button"
      className="action-card__save"
      aria-label={shownSave.label}
      aria-pressed={shownSave.saved}
      onClick={shownSave.onToggle}
    >
      <Icon name="bookmark" size={24} />
    </button>
  ) : null;

  const buttonClass = `btn btn--primary ${large ? "btn--md" : "btn--sm"}`;
  const mainButton = action.href ? (
    <a className={buttonClass} href={action.href} onClick={action.onClick}>
      {action.label}
    </a>
  ) : (
    <button type="button" className={buttonClass} onClick={action.onClick} aria-haspopup={action.hasPopup ? "dialog" : undefined}>
      {action.label}
    </button>
  );

  return (
    <Tag
      className={["action-card", `action-card--${size}`, `action-card--kind-${kind}`, className]
        .filter(Boolean)
        .join(" ")}
    >
      {large ? (
        <div className="action-card__band" aria-hidden={shownSave ? undefined : true}>
          <span className="action-card__band-icon" aria-hidden="true">
            <Icon name={icon ?? KIND_ICON[kind]} size={48} />
          </span>
          <p className="action-card__tab">{labelRow}</p>
          {saveButton}
        </div>
      ) : null}
      <div className="action-card__in">
        {large ? null : (
          <div className="action-card__top">
            <span className="action-card__dot" aria-hidden="true" />
            <p className="action-card__label">{labelRow}</p>
            {saveButton}
          </div>
        )}
        <Heading className="action-card__title">{title}</Heading>
        {shownBody ? <p className="action-card__body">{shownBody}</p> : null}
        {shownDetails && shownDetails.length > 0 ? (
          <ul className="action-card__details">
            {shownDetails.map((d) => (
              <li key={d.text}>
                <Icon name={d.icon} size={16} />
                <span className="u-visually-hidden">{d.label}: </span>
                {d.text}
              </li>
            ))}
          </ul>
        ) : null}
        {whyOpen ? (
          <div className="feed-card__why action-card__why">
            <b>Why it fits</b>
            <p>{whyOpen}</p>
          </div>
        ) : null}
        <div className="action-card__foot">
          {whyFolded ? (
            <details className="feed-card__why feed-card__why--fold action-card__why action-card__why--fold">
              <summary>
                <b>Why it fits</b>
                <Icon name="chevron-down" size={16} className="feed-card__why-caret" />
              </summary>
              <p>{whyFolded}</p>
            </details>
          ) : secondary ? (
            <span className="action-card__secondary">{secondary}</span>
          ) : null}
          {mainButton}
        </div>
      </div>
    </Tag>
  );
}

export default ActionCard;
