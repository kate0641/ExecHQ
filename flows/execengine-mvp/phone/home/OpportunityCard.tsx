"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ActionCard, ActionCardLabel, ActionCardPictureView, type ActionCardMatch, type ActionCardProps } from "@/components/insights/ActionCard";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { INSIGHTS_COPY, type Opportunity } from "@/mock/desktop";
import { workshopHref } from "@/flows/execengine-mvp/sections";
import { coverArtOf, coverToneOf, hasLogo, photoOf } from "@/flows/execengine-mvp/photos";
import { HOME_COPY as C } from "./home-days";
import { toggleDeadline, toggleSaved, useHome } from "@/flows/execengine-mvp/store";

const F = INSIGHTS_COPY.feed;
const KIND_ICON: Record<Opportunity["kind"], IconName> = { event: "calendar", podcast: "mic", article: "document" };


/** Save it. The icon is a bookmark on every card; a dated item goes to Upcoming and an undated
 *  one to the Library, and the green bar says which. On a card it sits at the top right of the
 *  picture. */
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
      {/* More details has the room: 10% over the card's 28 (15 Dec). */}
      <Icon name="bookmark" size={31} />
    </button>
  );
}

/** Once she has drafted a pitch for it, its button reopens that draft. */
function usePitchLabel(o: Opportunity): string {
  const home = useHome();
  const drafted = home.deadlines.some((d) => d.id === o.id && d.drafted) || home.drafts.some((d) => d.opp === o.id);
  return drafted ? F.continueDraft : F.pitch[o.pitch];
}

/** Pitch it, at the bottom right; on a card, More details just before it. Save is never down
 *  here: it sits at the top right of the picture. */
function ActionButtons({ o, more, from = "home" }: { o: Opportunity; more?: ReactNode; from?: "home" | "insights" }) {
  // In the Insights feed the button is the small size: a list she scans, one action a card.
  const label = usePitchLabel(o);
  return (
    <>
      {more}
      <Link href={workshopHref({ opp: o.id, from })} className={`btn btn--primary ${from === "insights" ? "btn--sm" : "btn--md"}`} aria-label={F.pitchName(label, o.name)}>
        {label}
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

/** How well it matches, as the action card's notice. */
export function matchOf(relevance: number): ActionCardMatch {
  return relevance >= 85 ? "strong" : relevance >= 70 ? "good" : "worth-a-look";
}

/** Save, as the action card takes it. A dated pitch goes to Upcoming, an undated one to the Library. */
function useSave(o: Opportunity): NonNullable<ActionCardProps["save"]> {
  const home = useHome();
  const saved = o.dueOn ? home.deadlines.some((d) => d.id === o.id) : home.saved.includes(o.id);
  return {
    saved,
    title: o.dueOn ? (saved ? C.saved : C.save) : saved ? C.savedLibrary : C.saveLibrary,
    label: o.dueOn ? C.saveName(o.name) : F.saveName(o.name),
    onToggle: () => (o.dueOn ? toggleDeadline(o.id) : toggleSaved(o.id)),
  };
}

/**
 * An opportunity as an action card: large on Home's Next Moves (its picture over the kind's
 * divider, Top Move or the kind and its match), medium in the Insights feed (the kind line). Both
 * show why it fits open, then More details and the button at the foot.
 */
export function OpportunityCard({
  o,
  top,
  onDetails,
  as,
  why,
  from,
  size = "large",
  headingLevel,
}: {
  o: Opportunity;
  top?: boolean;
  onDetails: (o: Opportunity) => void;
  as?: "article" | "li";
  why?: string;
  from?: "home" | "insights";
  size?: "large" | "medium";
  /** 4 where the cards sit under a level-3 heading, as on the desktop's Insights days. */
  headingLevel?: 3 | 4;
}) {
  const save = useSave(o);
  const pitchLabel = usePitchLabel(o);
  const byline = bylineOf(o);
  const key = o.deadline ?? (o.kind === "event" ? undefined : o.date);
  const details = [
    byline ? { icon: byline.icon, label: byline.srLabel, text: byline.text } : null,
    key ? { icon: (o.deadline ? "clock" : "calendar") as IconName, label: o.deadline ? F.facts.deadline : F.facts.when, text: key } : null,
  ].filter((d): d is { icon: IconName; label: string; text: string } => d !== null);
  const photo = photoOf(o.id);
  const cover = coverOf(o);
  return (
    <ActionCard
      as={as}
      size={size}
      headingLevel={headingLevel}
      kind="pitch"
      label={top ? C.topMove : undefined}
      icon={KIND_ICON[o.kind]}
      picture={{ tone: o.kind, photo, cover, logo: hasLogo(o.id) ? (o.from ?? o.source) : undefined }}
      match={matchOf(o.relevance)}
      save={save}
      title={o.name}
      details={details}
      why={why ?? o.why}
      secondary={
        <button type="button" className="link" aria-haspopup="dialog" aria-label={C.detailsName(o.name)} onClick={() => onDetails(o)}>
          {C.details}
        </button>
      }
      action={{ label: pitchLabel, name: F.pitchName(pitchLabel, o.name), href: workshopHref({ opp: o.id, from: from ?? "home" }) }}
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
            <div className="feed-card__media action-card--kind-pitch">
              {/* The card's own picture (cover, logo on navy, photo or stand-in), as on the card (15 Dec). */}
              <ActionCardPictureView
                picture={{ tone: o.kind, photo, cover: coverOf(o), logo: hasLogo(o.id) ? (o.from ?? o.source) : undefined }}
                icon={KIND_ICON[o.kind]}
              />
              <SaveIt o={o} className="action-card__save action-card__save--picture" />
            </div>
            {/* The card's own label row, in the card's place above the title: the kind's dot, Pitch
                (or Top Move) and the match. No tag on the picture (15 Dec). */}
            <ActionCardLabel kind="pitch" label={top ? C.topMove : undefined} match={matchOf(o.relevance)} className="action-card--kind-pitch ehome-takeover__label" />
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
