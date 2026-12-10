"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { FeedCard, type FeedCardProps } from "@/components/insights/FeedCard";
import { Badge } from "@/components/primitives/Badge";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { INSIGHTS_COPY, type Opportunity } from "@/mock/eric";
import { workshopHref } from "@/flows/execengine-mvp/sections";
import { coverArtOf, coverToneOf, hasLogo, photoOf } from "@/flows/execengine-mvp/photos";
import { HOME_COPY as C } from "./home-days";
import { toggleDeadline, toggleSaved, useHome } from "@/flows/execengine-mvp/store";

const F = INSIGHTS_COPY.feed;
const KIND_ICON: Record<Opportunity["kind"], IconName> = { event: "calendar", podcast: "mic", article: "document" };

/** Its one tag: Top Move, with a star, when it leads the day; otherwise how well it matches. */
function Tag({ o, top }: { o: Opportunity; top?: boolean }) {
  return (
    <p className="feed-card__tags">
      <Badge icon={top ? "star" : undefined}>
        {top ? C.topMove : F.matchWord(o.relevance)}
      </Badge>
    </p>
  );
}

/** Save it. One with a deadline goes in Upcoming, so its button is a calendar; one without
 *  goes to the Library, a bookmark. On a card it sits at the top right of the picture. */
/* Save is a bookmark on every card (8 Dec, until the team decides): one icon, one meaning. A dated
 * item still goes to Upcoming and an undated one to the Library, and the green bar says which. It was
 * a calendar on dated items (Kate, 4 Dec); see "Save icon" in the designer's notes. */
function SaveIt({ o, className }: { o: Opportunity; className: string }) {
  const home = useHome();
  const isSaved = o.dueOn ? home.deadlines.some((d) => d.id === o.id) : home.saved.includes(o.id);
  return (
    <button
      type="button"
      className={className}
      title={o.dueOn ? (isSaved ? C.saved : C.save) : isSaved ? C.savedLibrary : C.saveLibrary}
      aria-label={o.dueOn ? C.saveName(o.name) : F.saveName(o.name)}
      aria-pressed={isSaved}
      onClick={() => (o.dueOn ? toggleDeadline(o.id) : toggleSaved(o.id))}
    >
      <Icon name="bookmark" size={24} />
    </button>
  );
}

/** Pitch it, at the bottom right; on a card, More details just before it. Save is never down
 *  here: it sits at the top right of the picture. */
function ActionButtons({ o, more, from = "home" }: { o: Opportunity; more?: ReactNode; from?: "home" | "insights" }) {
  // In the Insights feed the button is the small size (9 Dec): a list she scans, one action a card.
  return (
    <>
      {more}
      <Link href={workshopHref({ opp: o.id, from })} className={`btn btn--primary ${from === "insights" ? "btn--sm" : "btn--md"}`} aria-label={F.pitchName(F.pitch[o.pitch], o.name)}>
        {F.pitch[o.pitch]}
      </Link>
    </>
  );
}

/** A podcast's square cover, whole inside a band of its own art blurred, in place of a photo. */
function coverOf(o: Opportunity): { name: string; tone: string; art: string } | undefined {
  const tone = o.kind === "podcast" ? coverToneOf(o.id) : undefined;
  return tone ? { name: o.name, tone, art: coverArtOf(o.id) } : undefined;
}

/** The line under its name, as on the post card: who posted it, how often a show runs, when and
 *  where an event is, or the publication. None when it has none of them. */
function bylineOf(o: Opportunity): { icon: IconName; text: string; srLabel: string } | undefined {
  if (o.post) return { icon: "linkedin", text: o.post.by, srLabel: C.postBy };
  if (o.show) return { icon: "mic", text: o.show.cadence, srLabel: C.podcastRuns };
  if (o.kind === "event" && o.date) return { icon: "calendar", text: o.where ? `${o.date} · ${o.where}` : o.date, srLabel: C.eventOn };
  if (o.from) return { icon: "document", text: o.from, srLabel: C.publishedIn };
  return undefined;
}

/**
 * An opportunity on Home: its picture with one tag (Top Move, or how well it
 * matches), its name, its byline and the date that matters (its deadline, or when it is), why it fits, then
 * More details and Pitch this at the bottom right, with Save at the top right of its picture.
 */
export function OpportunityCard({
  o,
  top,
  onDetails,
  as,
  stamp,
  why,
  from,
  fold,
  bare,
}: {
  o: Opportunity;
  top?: boolean;
  onDetails: (o: Opportunity) => void;
  /** In the Insights feed: a list item, stamped with its kind and the time it came in, with the
   *  feed's own why-it-fits line, and Pitch this opening the Workshop from Insights. */
  as?: "article" | "li";
  stamp?: FeedCardProps["stamp"];
  why?: string;
  from?: "home" | "insights";
  /** In the feed, Why it fits is folded behind its label, and the card has no picture. */
  fold?: boolean;
  bare?: boolean;
}) {
  const key = o.deadline ?? o.date;
  // In the feed (no picture), More details sits with the details, so she reads them and can open the
  // rest before Why it fits (10 Dec); on Home it stays at the foot, left of the button.
  const more = (
    <button type="button" className="link ehome__more ehome-move__more" aria-haspopup="dialog" aria-label={C.detailsName(o.name)} onClick={() => onDetails(o)}>
      {C.details}
      <Icon name="chevron" size={16} />
    </button>
  );
  return (
    <FeedCard
      as={as}
      stamp={stamp}
      className="ehome-move ehome-move--opportunity"
      picture={bare ? undefined : { icon: KIND_ICON[o.kind], tone: o.kind, photo: photoOf(o.id), cover: coverOf(o), logo: hasLogo(o.id) ? (o.from ?? o.source) : undefined, className: "ehome-move__image" }}
      tag={{ label: top ? C.topMove : F.matchWord(o.relevance), icon: top ? "star" : undefined }}
      corner={<SaveIt o={o} className="feed-card__save" />}
      name={o.name}
      byline={bylineOf(o)}
      size="large"
      underByline={
        <>
          {key ? (
            <p className="ehome-move__date">
              <Icon name={o.deadline ? "clock" : "calendar"} size={16} />
              {key}
            </p>
          ) : null}
          {bare ? more : null}
        </>
      }
      why={{ label: F.whyFits, text: why ?? o.why, fold, inActions: fold }}
      after={fold ? more : undefined}
      actions={<ActionButtons o={o} from={from} more={fold || bare ? undefined : more} />}
    />
  );
}

/**
 * All of an opportunity, over the whole screen: its picture and tag, its name, a link
 * out to its site, what it is, why it fits, every fact, Save at the top right of its picture,
 * and Pitch this at the bottom right.
 */
export function OpportunityTakeover({ o, top, onClose }: { o: Opportunity | null; top?: boolean; onClose: () => void }) {
  const facts = o
    ? (
        [
          ["calendar", F.facts.when, o.date],
          ["pin", F.facts.where, o.where],
          ["clock", F.facts.deadline, o.deadline],
          ["document", C.sourceFact, o.source],
          ["person", F.facts.contact, o.contact.person ?? o.contact.route, o.contact.person ? o.contact.route : undefined],
        ] as [IconName, string, string | undefined, string?][]
      ).filter((f): f is [IconName, string, string, string?] => Boolean(f[2]))
    : [];
  const photo = o ? photoOf(o.id) : undefined;
  return (
    <Sheet open={o !== null} onClose={onClose} label={o?.name ?? ""} size="full">
      {o ? (
        <>
          <div className="ehome-takeover__bar">
            <CloseButton className="ehome-sheet__close" label={C.closeDetails} onClick={onClose} />
          </div>
          <div className="ehome-takeover__body">
            <div className="feed-card__media">
              <div className={`feed-card__image feed-card__image--${o.kind}${photo ? ` feed-card__image--photo photo--${photo}` : ""}`} aria-hidden="true">
                {photo ? null : <Icon name={KIND_ICON[o.kind]} size={48} />}
              </div>
              <Tag o={o} top={top} />
              <SaveIt o={o} className="feed-card__save" />
            </div>
            <h2 className="ehome-takeover__title">{o.name}</h2>
            <a className="feed-card__visit" href={o.site} target="_blank" rel="noopener noreferrer" aria-label={C.visitName(o.name)}>
              {C.visit}
              <Icon name="external-link" size={14} />
            </a>
            <p className="ehome-takeover__desc">{o.description}</p>
            <p className="feed-card__why">
              <b>{F.whyFits}</b>
              {o.why}
            </p>
            <dl className="feed-card__facts">
              {facts.map(([icon, label, text, sub]) => (
                <div key={label}>
                  <dt>
                    <Icon name={icon} size={16} />
                    <span className="u-visually-hidden">{label}</span>
                  </dt>
                  <dd>
                    {text}
                    {sub ? <small>{sub}</small> : null}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="ehome-takeover__foot">
            <div className="feed-card__actions">
              <ActionButtons o={o} />
            </div>
          </div>
        </>
      ) : null}
    </Sheet>
  );
}
