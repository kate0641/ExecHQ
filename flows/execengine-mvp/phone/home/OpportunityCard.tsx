"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { INSIGHTS_COPY, type Opportunity } from "@/mock/eric";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { HOME_COPY as C } from "./home-days";
import { toggleDeadline, toggleSaved, useHome } from "@/flows/execengine-mvp/store";

const F = INSIGHTS_COPY.feed;
const KIND_ICON: Record<Opportunity["kind"], IconName> = { event: "calendar", podcast: "mic", article: "document" };

/** Its one tag: Top Move, with a star, when it leads the day; otherwise how well it matches. */
function Tag({ o, top }: { o: Opportunity; top?: boolean }) {
  return (
    <p className="feed-card__tags">
      <span className={`feed-card__tag${top ? " ehome-move__top" : ""}`}>
        {top ? <Icon name="star" size={14} /> : null}
        {top ? C.topMove : F.matchWord(o.relevance)}
      </span>
    </p>
  );
}

/** Pitch it, save it, and, on a card, More details at the right. Saving one with a deadline puts
 *  it on My Deadlines, so its button is a calendar; one without goes to the Library, a bookmark. */
function Actions({ o, more }: { o: Opportunity; more?: ReactNode }) {
  const home = useHome();
  const isSaved = o.dueOn ? home.deadlines.some((d) => d.id === o.id) : home.saved.includes(o.id);
  return (
    <div className="feed-card__actions">
      <Link href={`${sectionHref("advisor")}&opp=${o.id}`} className="btn btn--primary btn--md" aria-label={F.pitchName(F.pitch[o.pitch], o.name)}>
        {F.pitch[o.pitch]}
      </Link>
      <button
        type="button"
        className="feed-card__icon"
        title={o.dueOn ? (isSaved ? C.saved : C.save) : isSaved ? C.savedLibrary : C.saveLibrary}
        aria-label={o.dueOn ? C.saveName(o.name) : F.saveName(o.name)}
        aria-pressed={isSaved}
        onClick={() => (o.dueOn ? toggleDeadline(o.id) : toggleSaved(o.id))}
      >
        <Icon name={o.dueOn ? "calendar" : "bookmark"} size={18} />
      </button>
      {more}
    </div>
  );
}

/**
 * An opportunity on Home (Erik, 3 Dec): its picture with one tag (Top Move, or how well it
 * matches), its name, why it fits, the date that matters (its deadline, or when it is), then
 * Pitch this, Save, and More details.
 */
export function OpportunityCard({
  o,
  top,
  onDetails,
}: {
  o: Opportunity;
  top?: boolean;
  onDetails: (o: Opportunity) => void;
}) {
  const key = o.deadline ?? o.date;
  return (
    <article className="feed-card ehome-move ehome-move--opportunity">
      <div className="feed-card__media">
        <div className={`feed-card__image feed-card__image--${o.kind} ehome-move__image`} aria-hidden="true">
          <Icon name={KIND_ICON[o.kind]} size={40} />
        </div>
        <Tag o={o} top={top} />
      </div>
      <div className="feed-card__body">
        <h3 className="feed-card__gets">{o.name}</h3>
        <p className="feed-card__why">
          <b>{F.whyFits}</b>
          {o.why}
        </p>
        {key ? (
          <p className="ehome-move__date">
            <Icon name={o.deadline ? "clock" : "calendar"} size={16} />
            {key}
          </p>
        ) : null}
        <Actions
          o={o}
          more={
            <button type="button" className="link ehome__more ehome-move__more" aria-haspopup="dialog" aria-label={C.detailsName(o.name)} onClick={() => onDetails(o)}>
              {C.details}
              <Icon name="chevron" size={16} />
            </button>
          }
        />
      </div>
    </article>
  );
}

/**
 * All of an opportunity, over the whole screen (Erik, 3 Dec): its picture and tag, its name, a link
 * out to its site, what it is, why it fits, every fact, and its buttons at the foot.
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
  return (
    <Sheet open={o !== null} onClose={onClose} label={o?.name ?? ""} className="ehome-takeover">
      {o ? (
        <>
          <div className="ehome-takeover__bar">
            <button type="button" className="ehome-sheet__close" onClick={onClose}>
              <Icon name="close" size={20} />
              <span className="u-visually-hidden">{C.closeDetails}</span>
            </button>
          </div>
          <div className="ehome-takeover__body">
            <div className="feed-card__media">
              <div className={`feed-card__image feed-card__image--${o.kind}`} aria-hidden="true">
                <Icon name={KIND_ICON[o.kind]} size={48} />
              </div>
              <Tag o={o} top={top} />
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
            <Actions o={o} />
          </div>
        </>
      ) : null}
    </Sheet>
  );
}
