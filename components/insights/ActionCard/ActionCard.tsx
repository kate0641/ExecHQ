import Link from "next/link";
import type { MouseEventHandler, ReactNode } from "react";
import { Icon, type IconName } from "@/components/primitives/Icon";

export type ActionCardSize = "large" | "medium" | "compact";

export type ActionCardKind =
  | "read"
  | "pitch"
  | "post"
  | "attend"
  | "press"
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
  /** What it is, read before it by screen readers. Leave out when the text says it. */
  label?: string;
  text: string;
  /** The most urgent line, such as a close deadline: the one compact keeps. */
  urgent?: boolean;
}

/** Large only: a real picture in the band, by the Card picture rules. `photo` names its
 *  `photo--<name>` class; `cover` is a podcast's square art on its own blurred band; `logo` is a
 *  site that gives only its logo, set as a wordmark on navy. Without one, the band is the kind's
 *  color and icon. */
export interface ActionCardPicture {
  /** The stand-in's color by source (read, event, podcast, article), with the icon on it. */
  tone?: string;
  photo?: string;
  cover?: { name: string; tone: string; art?: string };
  logo?: string;
}

export interface ActionCardProps {
  /** `li` in a list of cards, `article` on its own. */
  as?: "article" | "li";
  className?: string;
  /** Large: picture band over a 4px kind-color divider, then medium's body; 18 title, 44 button,
   *  shadow. Medium: dot and word, the kind's strip across the top, 36 button. Compact: as medium, one
   *  detail line, no match, save or why. */
  size: ActionCardSize;
  /** Sets the label's default word, the dot and kind-line color, and the band's stand-in color. */
  kind: ActionCardKind;
  /** The type label. Defaults to the kind's name; "Top move" and the like override it. */
  label?: string;
  /** Large only: the band's icon. Defaults to the kind's own icon. */
  icon?: IconName;
  /** Large only: a photo, cover or logo in place of the kind's stand-in. */
  picture?: ActionCardPicture;
  /** How well it fits, after the label in the notice color. Off on compact. */
  match?: ActionCardMatch;
  /** "3 weeks left", after the label (and match) in the notice color. */
  timeLeft?: string;
  /** The bookmark, on things from outside ExecEngine. Off on compact. */
  save?: { saved: boolean; label: string; title?: string; onToggle?: () => void };
  title: string;
  headingLevel?: 3 | 4;
  /** Large only: sentences about the move, for ExecEngine's own moves (check-in, week in review). */
  body?: string;
  /** Up to three on large and medium; compact shows the first, the most urgent. */
  details?: readonly ActionCardDetail[];
  /** The reason it fits. Always open on large and medium (plain type, no box); off on compact. */
  why?: string;
  /** The link at the foot's left: "More details", "Remove". Its tap area is 44 tall. */
  secondary?: ReactNode;
  /** The one button: yellow (primary) on large and medium, light blue (secondary) on compact,
   *  which sits in a supporting panel. 44 on large, 36 on medium and compact. */
  /** Left of the foot, before the link: a state such as "Done", with no button after it. */
  status?: ReactNode;
  /** Required, except on a card she has finished, whose foot is its status and a link. */
  action?: {
    label: string;
    /** Its accessible name, when the label alone doesn't say what for. */
    name?: string;
    /** A page in the prototype, or with `external` a site, opened in a new tab with its mark. */
    href?: string;
    external?: boolean;
    onClick?: MouseEventHandler;
    hasPopup?: boolean;
  };
}

const KIND_NAME: Record<ActionCardKind, string> = {
  read: "Read",
  pitch: "Pitch",
  post: "Post",
  attend: "Attend",
  press: "Press",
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
  post: "pencil",
  attend: "calendar",
  press: "document",
  "check-in": "message",
  signals: "trend-up",
  deadline: "clock",
  "follow-up": "message",
  review: "chart-bar",
  win: "star",
};

/** The content types, as Insights sorts them. Only these carry the kind's dot on the label row;
 *  ExecEngine's own moves (check-in, Signal Picture, week in review…) keep their band color but no
 *  dot, so the dot only ever means a content type. */
const CONTENT_KINDS: ReadonlySet<ActionCardKind> = new Set(["read", "pitch", "post", "attend", "press"]);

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
  picture,
  match,
  timeLeft,
  save,
  title,
  headingLevel = 3,
  body,
  details,
  why,
  secondary,
  status,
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
  const whyOpen = !compact && why ? why : undefined;

  const notices = [shownMatch ? MATCH_LABEL[shownMatch] : null, timeLeft].filter(Boolean);

  const saveButton = shownSave ? (
    <button
      type="button"
      className={large ? "action-card__save action-card__save--picture" : "action-card__save"}
      title={shownSave.title}
      aria-label={shownSave.label}
      aria-pressed={shownSave.saved}
      onClick={shownSave.onToggle}
    >
      <Icon name="bookmark" size={large ? 28 : 24} />
    </button>
  ) : null;

  // Yellow is the screen's main action, so it belongs to the large and medium cards. A compact card
  // sits in a supporting panel beside them, so its action is secondary (light blue), as Upcoming's
  // Mark submitted was in the prototype's own list before the action card.
  const buttonClass = `btn ${compact ? "btn--secondary" : "btn--primary"} ${large ? "btn--md" : "btn--sm"}`;
  const mainButton = !action ? null : action.href && action.external ? (
    <a className={buttonClass} href={action.href} target="_blank" rel="noopener noreferrer" aria-label={action.name} onClick={action.onClick}>
      {action.label}
      <Icon name="external-link" size={14} />
    </a>
  ) : action.href ? (
    <Link className={buttonClass} href={action.href} aria-label={action.name} onClick={action.onClick}>
      {action.label}
    </Link>
  ) : (
    <button type="button" className={buttonClass} aria-label={action.name} onClick={action.onClick} aria-haspopup={action.hasPopup ? "dialog" : undefined}>
      {action.label}
    </button>
  );

  const shownPicture = large && picture && (picture.tone || picture.photo || picture.cover || picture.logo) ? picture : undefined;
  const pictureNode = shownPicture ? <ActionCardPictureView picture={shownPicture} icon={icon ?? KIND_ICON[kind]} /> : null;

  return (
    <Tag
      className={["action-card", `action-card--${size}`, `action-card--kind-${kind}`, className]
        .filter(Boolean)
        .join(" ")}
    >
      {large ? (
        <div className="action-card__band">
          {pictureNode ?? (
            <span className="action-card__band-icon" aria-hidden="true">
              <Icon name={icon ?? KIND_ICON[kind]} size={48} />
            </span>
          )}
          {saveButton}
        </div>
      ) : null}
      <div className="action-card__in">
        <ActionCardLabel kind={kind} label={label} notices={notices}>
          {large ? null : saveButton}
        </ActionCardLabel>
        <Heading className="action-card__title">{title}</Heading>
        {shownBody ? <p className="action-card__body">{shownBody}</p> : null}
        {shownDetails && shownDetails.length > 0 ? (
          <ul className="action-card__details">
            {shownDetails.map((d) => (
              <li key={d.text}>
                <Icon name={d.icon} size={16} />
                {d.label ? <span className="u-visually-hidden">{d.label}: </span> : null}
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
        {/* No foot when there is nothing in it: a card shown only for context (16 Dec). */}
        {status || secondary || mainButton ? (
          <div className="action-card__foot">
            {status ? <span className="action-card__status">{status}</span> : null}
            {secondary ? (
              <span className="action-card__secondary">{secondary}</span>
            ) : null}
            {mainButton}
          </div>
        ) : null}
      </div>
    </Tag>
  );
}

/** The card's label row: the kind's dot, the kind (or a label such as Top Move), then its notices,
 *  such as the match. Exported so a fuller view of the same thing (More details) says it the same
 *  way, in the same place: above the title (15 Dec). */
export function ActionCardLabel({
  kind,
  label,
  notices,
  match,
  className,
  children,
}: {
  kind: ActionCardKind;
  label?: string;
  notices?: (string | undefined | null)[];
  match?: ActionCardMatch;
  className?: string;
  children?: ReactNode;
}) {
  const shown = notices ?? [match ? MATCH_LABEL[match] : null];
  return (
    <div className={["action-card__top", className].filter(Boolean).join(" ")}>
      {CONTENT_KINDS.has(kind) ? <span className="action-card__dot" aria-hidden="true" /> : null}
      <p className="action-card__label">
        <span className="action-card__type">{label ?? KIND_NAME[kind]}</span>
        {shown.filter(Boolean).map((n) => (
          <span key={n as string} className="action-card__notice">
            {n}
          </span>
        ))}
      </p>
      {children}
    </div>
  );
}

/** The card's picture: a cover, a logo on navy, a photo, or the kind's stand-in with its icon.
 *  Exported so a fuller view of the same thing (More details) shows the same picture (15 Dec). */
export function ActionCardPictureView({ picture, icon }: { picture: ActionCardPicture; icon: IconName }) {
  return (
    <div
      className={[
        "feed-card__image action-card__picture",
        picture.cover
          ? `feed-card__image--cover${picture.cover.art ? ` feed-card__image--art cover--${picture.cover.art}` : ""}`
          : picture.logo
            ? "feed-card__image--logo"
            : picture.photo
              ? `feed-card__image--photo photo--${picture.photo}`
              : `feed-card__image--${picture.tone}`,
      ].join(" ")}
      aria-hidden="true"
    >
      {picture.cover ? (
        <span className={["feed-card__cover", picture.cover.art ? null : `feed-card__cover--${picture.cover.tone}`].filter(Boolean).join(" ")}>
          {picture.cover.art ? null : <span className="feed-card__cover-name">{picture.cover.name}</span>}
        </span>
      ) : picture.logo ? (
        <span className="feed-card__logo">{picture.logo}</span>
      ) : picture.photo ? null : (
        <Icon name={icon} size={48} />
      )}
    </div>
  );
}

export default ActionCard;
