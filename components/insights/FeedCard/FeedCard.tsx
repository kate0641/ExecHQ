import type { ReactNode } from "react";
import { Badge } from "@/components/primitives/Badge";
import { Icon, type IconName } from "@/components/primitives/Icon";

/** A fact on a card, on one line: its icon, its label for screen readers, the fact, its less
 *  important half in grey after it, and whether it is urgent (a close deadline). */
export interface FeedCardFact {
  icon: IconName;
  label: string;
  text: string;
  more?: string;
  urgent?: boolean;
}

/** A square cover, such as a podcast's show art, set whole inside the band rather than filling it.
 *  `art` names its `cover--<name>` class in styles/app.css: the art, sharp in the middle and blown
 *  up and blurred behind it. Without it, the band is navy and a stand-in square in `tone` (a
 *  picture colour: read, event, podcast, article) carries the show's name. */
export interface FeedCardCover {
  name: string;
  tone: string;
  art?: string;
}

export interface FeedCardProps {
  /** `li` in a list of cards, `article` on its own. */
  as?: "article" | "li";
  className?: string;
  /** The picture across the top: its icon and its colour (`read`, `event`, `podcast`,
   *  `article`, or a move such as `check-in`), or a photo in place of the icon, named for its
   *  `photo--<name>` class in styles/app.css. The tint shows behind it while it loads. `logo` is a
   *  site that gives only its logo: whole in the middle of a navy band. Here its name, set as a
   *  wordmark, stands in for the logo the real product loads. Leave it out for a card with no
   *  picture, as in the Insights feed (9 Dec): Save then sits at the card's top right, and the tag
   *  follows the stamp. */
  picture?: { icon: IconName; tone: string; photo?: string; cover?: FeedCardCover; logo?: string; className?: string };
  /** One tag on the picture, at the top left: Top Move, Strong match, Weekly check-in. */
  tag?: { label: string; icon?: IconName };
  /** At the picture's top right: Save. */
  corner?: ReactNode;
  /** Over the name, in a feed: its kind and the time it came in. */
  stamp?: { icon: IconName; label: string; srLabel?: string; time?: string; dateTime?: string };
  name: string;
  /** Under the name: who made it, with an icon for where, as a LinkedIn post's author. The icon's
   *  meaning is said in `srLabel`, read before the name. */
  byline?: { icon: IconName; text: string; srLabel: string };
  /** Under the byline, in the same group: the date that matters, such as a deadline. */
  underByline?: ReactNode;
  headingLevel?: 3 | 4;
  /** `large` for a card that stands alone, as Home's moves do. */
  size?: "default" | "large";
  /** One link to the thing itself: what she'd do there, and where. Opens in a new tab. */
  link?: { text: string; href: string; newTabLabel: string };
  /** What it is, in a sentence. */
  desc?: string;
  /** The green box: why it fits, headed with how well it matches. `fold` closes it behind its
   *  label, a disclosure she opens with a tap, as in a feed where every card has one. `inActions`
   *  moves the folded one into the foot, left of the buttons, when `after` holds a link she wants
   *  first (a Pitch card's More details, 9 Dec). */
  why?: { label: string; text: string; fold?: boolean; inActions?: boolean };
  facts?: readonly FeedCardFact[];
  /** Anything between the facts and the buttons, such as the date that matters. */
  after?: ReactNode;
  /** Its buttons, at the foot. */
  actions: ReactNode;
}

/**
 * One pick, or one move, as a card: its picture with one tag, its name (with who made it, for a
 * post), a link out, what it is or
 * why it fits, its facts one line each, then its buttons. The Insights feed, Home's moves and the
 * opportunities on Home all use it.
 */
export function FeedCard({
  as: Tag = "article",
  className,
  picture,
  tag,
  corner,
  stamp,
  name,
  byline,
  underByline,
  headingLevel = 3,
  size = "default",
  link,
  desc,
  why,
  facts,
  after,
  actions,
}: FeedCardProps) {
  const Heading = headingLevel === 4 ? "h4" : "h3";
  const whyFold = why?.fold ? (
    <details className="feed-card__why feed-card__why--fold">
      <summary>
        <b>{why.label}</b>
        <Icon name="chevron-down" size={16} className="feed-card__why-caret" />
      </summary>
      <p>{why.text}</p>
    </details>
  ) : null;
  return (
    <Tag className={["feed-card", picture ? null : "feed-card--bare", className].filter(Boolean).join(" ")}>
      {picture ? (
        <div className="feed-card__media">
          <div
            className={[
              "feed-card__image",
              `feed-card__image--${picture.tone}`,
              picture.cover ? `feed-card__image--cover${picture.cover.art ? ` feed-card__image--art cover--${picture.cover.art}` : ""}` : picture.logo ? "feed-card__image--logo" : picture.photo ? `feed-card__image--photo photo--${picture.photo}` : null,
              picture.className,
            ]
              .filter(Boolean)
              .join(" ")}
            aria-hidden="true"
          >
            {picture.cover ? (
              <span
                className={["feed-card__cover", picture.cover.art ? null : `feed-card__cover--${picture.cover.tone}`].filter(Boolean).join(" ")}
              >
                {picture.cover.art ? null : <span className="feed-card__cover-name">{picture.cover.name}</span>}
              </span>
            ) : picture.logo ? (
              <span className="feed-card__logo">{picture.logo}</span>
            ) : picture.photo ? null : (
              <Icon name={picture.icon} size={40} />
            )}
          </div>
          {tag ? (
            <p className="feed-card__tags">
              <Badge icon={tag.icon}>{tag.label}</Badge>
            </p>
          ) : null}
          {corner}
        </div>
      ) : (
        corner
      )}
      <div className="feed-card__body">
        {stamp ? (
          <p className="efeed__stamp feed-card__stamp">
            <Badge icon={stamp.icon}>
              {stamp.srLabel ? <span className="u-visually-hidden">{stamp.srLabel}</span> : null}
              <span aria-hidden={stamp.srLabel ? true : undefined}>{stamp.label}</span>
            </Badge>
            {stamp.time ? <time dateTime={stamp.dateTime}>{stamp.time}</time> : null}
            {!picture && tag ? <span className="feed-card__stamp-tag">{tag.label}</span> : null}
          </p>
        ) : !picture && tag ? (
          <p className="feed-card__tags">
            <Badge icon={tag.icon}>{tag.label}</Badge>
          </p>
        ) : null}
        <Heading className={size === "large" ? "feed-card__gets" : "feed-card__name"}>{name}</Heading>
        {byline || underByline ? (
          <div className="feed-card__meta">
            {byline ? (
              <p className="feed-card__byline">
                <Icon name={byline.icon} size={16} />
                <span className="u-visually-hidden">{byline.srLabel} </span>
                {byline.text}
              </p>
            ) : null}
            {underByline}
          </div>
        ) : null}
        {link ? (
          <p className="feed-card__from">
            <a className="feed-card__visit" href={link.href} target="_blank" rel="noopener noreferrer">
              {link.text}
              <Icon name="external-link" size={14} />
              <span className="u-visually-hidden">{link.newTabLabel}</span>
            </a>
          </p>
        ) : null}
        {desc ? <p className="feed-card__desc">{desc}</p> : null}
        {why?.fold && !why.inActions ? (
          whyFold
        ) : why && !why.fold ? (
          <p className="feed-card__why">
            <b>{why.label}</b>
            {why.text}
          </p>
        ) : null}
        {facts?.length ? (
          <dl className="feed-card__facts">
            {facts.map((f) => (
              <div key={f.label} className={f.urgent ? "feed-card__urgent" : undefined}>
                <dt>
                  <Icon name={f.icon} size={16} />
                  <span className="u-visually-hidden">{f.label}</span>
                </dt>
                <dd>
                  {f.text}
                  {f.more ? <span className="feed-card__more">{` · ${f.more}`}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        {after}
        <div className="feed-card__actions">
          {why?.inActions ? whyFold : null}
          {actions}
        </div>
      </div>
    </Tag>
  );
}

export default FeedCard;
