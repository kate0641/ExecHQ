"use client";

import Link from "next/link";
import { type Dispatch, type ReactNode, type SetStateAction } from "react";
import { shortCapsDate } from "@/components/dates";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { conceptHref } from "@/lib/manifest";
import { publisherName, TODAYS_READS, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY as C, OPPORTUNITIES, PUBLISHER_SITES, type Opportunity, type OpportunityKind, type PitchTarget } from "@/mock/eric";

const O = C.opportunities;
const F = C.feed;
/** How many cards the feed shows at once: six, in a grid three across (option A, Kate 3 Dec). */
const AT_ONCE = 6;
const KIND_ICON: Record<OpportunityKind, IconName> = { event: "calendar", podcast: "mic", article: "document" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-15" → ["Jan", 15]. */
const monthDay = (iso: string): [string, number] => {
  const d = new Date(`${iso}T00:00:00Z`);
  return [MONTHS[d.getUTCMonth()], d.getUTCDate()];
};
const time = (iso?: string) => (iso ? new Date(`${iso}T00:00:00Z`).getTime() : Infinity);

/** About 230 words a minute, rounded up. */
export const minutes = (read: BriefingRead) => {
  const words = read.body
    .flat()
    .map((part) => (typeof part === "string" ? part : part.text))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 230));
};

type Item = { read: BriefingRead } | { opp: Opportunity };

/** A round icon button with its words in a tooltip and for screen readers: Save. Pressed shows
 *  filled. */
function IconToggle({
  icon,
  label,
  name,
  pressed,
  onClick,
}: {
  icon: IconName;
  /** What it says on hover. */
  label: string;
  /** What it says to a screen reader, naming the card. */
  name: string;
  pressed?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="feed-card__icon"
      title={label}
      aria-label={name}
      aria-pressed={pressed}
      onClick={onClick}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

/** An opportunity she put on her deadlines. `done` is kept for the box; the strip does not show it. */
export type Deadline = { id: string; done: boolean };

/**
 * Insights & Opportunities as a feed, like the Briefing (Eric 2 Dec; option A, Kate 2 Dec). Six
 * cards at once in a grid three across, no filters (option A, Kate 3 Dec): the opportunities
 * matched to her goals and today's reads, taking turns, best match first. A note under the heading
 * says what to do here and how it works, and Your deadlines runs as a strip above the grid. Reads
 * stay for the day, opportunities with a deadline until it passes, the rest for the day; new ones
 * arrive daily, and she can't dismiss one. Every card shows everything (see FeedCard). A read has
 * Read it and Save; an opportunity has one main button, Pitch this, which opens Growth Advisor on
 * the right target, then Save and how long is left to pitch. Saving keeps the card in the feed,
 * marked saved: a read, or an opportunity with no deadline, goes to the Content Library; one with a
 * deadline goes to Your deadlines. ExecEngine finds the sources itself, so there is no list of them.
 */
export function InsightsTab({
  headingId,
  onPitch,
  welcome,
  saved,
  onToggleSave,
  deadlines,
  onDeadlines,
}: {
  headingId: string;
  onPitch: (target: PitchTarget) => void;
  /** The welcome card, on her first visits: on top, since she lands here. */
  welcome?: ReactNode;
  /** What she saved, kept by the page so the Content Library shows it too. */
  saved: readonly string[];
  onToggleSave: (id: string) => void;
  /** Her deadlines, kept by the page so they last across tabs. */
  deadlines: readonly Deadline[];
  onDeadlines: Dispatch<SetStateAction<Deadline[]>>;
}) {
  const loop = useLoop();
  const briefing = conceptHref("daily-briefing", "concept-2");

  // An opportunity whose deadline has passed has left the feed.
  const opps = OPPORTUNITIES.filter((o) => !o.dueOn || o.dueOn >= loop.today).sort((a, b) => b.relevance - a.relevance);
  // An opportunity and a read take turns, the best opportunity first, six in all.
  const items: Item[] = [];
  opps.forEach((opp, i) => {
    items.push({ opp });
    if (TODAYS_READS[i]) items.push({ read: TODAYS_READS[i] });
  });
  items.splice(AT_ONCE);
  // Her deadlines, soonest first.
  const mine = deadlines
    .map((d) => OPPORTUNITIES.find((o) => o.id === d.id))
    .filter((o): o is Opportunity => Boolean(o))
    .sort((a, b) => time(a.dueOn) - time(b.dueOn));
  const onList = (id: string) => deadlines.some((d) => d.id === id);
  // Saving an opportunity: one with a deadline goes to Your deadlines, one without to the Library.
  const isSaved = (o: Opportunity) => (o.deadline ? onList(o.id) : saved.includes(o.id));
  const toggleDeadline = (id: string) =>
    onDeadlines((all) => (all.some((d) => d.id === id) ? all.filter((d) => d.id !== id) : [...all, { id, done: false }]));

  return (
    <div className="eric-insights insights-feed">
      {welcome}
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Insights & Opportunities
        </h2>
        <p className="eric-section__text">{F.lead(shortCapsDate(loop.today))}</p>
      </div>
      <p className="insights-feed__how">{F.how}</p>

      <section className="feed-deadline-strip" aria-labelledby="feed-deadlines">
        <h3 className="feed-deadline-strip__heading" id="feed-deadlines">
          {F.deadlines}
        </h3>
        {mine.length ? (
          <ul className="feed-deadline-strip__list">
            {mine.map((o) => {
              const [month, day] = o.dueOn ? monthDay(o.dueOn) : ["", 0];
              return (
                <li key={o.id} className="feed-deadline-strip__item">
                  {o.dueOn ? <b>{`${month} ${day}`}</b> : null}
                  <span>{o.name}</span>
                  <button type="button" className="feed-deadline-strip__remove" onClick={() => toggleDeadline(o.id)}>
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{F.remove(o.name)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="eric-section__text">{F.deadlinesEmpty}</p>
        )}
      </section>

      <ul className="insights-feed__list" aria-label={F.feedLabel}>
        {items.map((item) =>
          "read" in item ? (
            <FeedCard
              key={item.read.id}
              read
              icon="book"
              tag={F.readKind(minutes(item.read))}
              gets={item.read.reason}
              name={item.read.title}
              from={publisherName(item.read.publisherId)}
              site={PUBLISHER_SITES[item.read.publisherId]}
              description={item.read.standfirst}
            >
              <Link href={briefing} className="btn btn--secondary btn--md" aria-label={F.readItName(item.read.title)}>
                {F.readIt}
              </Link>
              <IconToggle
                icon="bookmark"
                pressed={saved.includes(item.read.id)}
                label={saved.includes(item.read.id) ? F.saved : F.save}
                name={F.saveName(item.read.title)}
                onClick={() => onToggleSave(item.read.id)}
              />
            </FeedCard>
          ) : (
            <FeedCard
              key={item.opp.id}
              icon={KIND_ICON[item.opp.kind]}
              kind={item.opp.kind}
              tag={O.kindShort[item.opp.kind]}
              match={F.matchWord(item.opp.relevance)}
              gets={item.opp.value}
              name={item.opp.name}
              site={item.opp.site}
              description={item.opp.description}
              why={item.opp.why}
              facts={(
                [
                  ["calendar", F.facts.when, item.opp.date],
                  ["pin", F.facts.where, item.opp.where],
                  ["clock", F.facts.deadline, item.opp.deadline],
                  ["document", F.facts.source, item.opp.source],
                  ["person", F.facts.contact, item.opp.contact.person ?? item.opp.contact.route, item.opp.contact.person ? item.opp.contact.route : undefined],
                ] as [IconName, string, string | undefined, string?][]
              ).filter((f): f is [IconName, string, string, string?] => Boolean(f[2]))}
            >
              <Button aria-label={F.pitchName(F.pitch[item.opp.pitch], item.opp.name)} onClick={() => onPitch(item.opp.pitch)}>
                {F.pitch[item.opp.pitch]}
              </Button>
              <IconToggle
                icon="bookmark"
                pressed={isSaved(item.opp)}
                label={item.opp.deadline ? (isSaved(item.opp) ? F.onDeadlines : F.saveDeadline) : isSaved(item.opp) ? F.saved : F.save}
                name={item.opp.deadline ? F.saveDeadlineName(item.opp.name) : F.saveName(item.opp.name)}
                onClick={() => (item.opp.deadline ? toggleDeadline(item.opp.id) : onToggleSave(item.opp.id))}
              />
              {item.opp.dueOn ? (
                <span className="feed-card__left">
                  <b>{F.left(daysBetween(loop.today, item.opp.dueOn))}</b>
                  {F.toPitch}
                </span>
              ) : null}
            </FeedCard>
          )
        )}
      </ul>
      <p className="eric-section__text insights-feed__honest">{O.honest}</p>
    </div>
  );
}

/**
 * One pick, with nothing hidden (option A, Kate 3 Dec): its picture, with what it is and how well it
 * matches on it; what it gets her as the heading; its name with a link to its own site; what it is;
 * why it fits; its facts, one per line with an icon; then its buttons.
 */
function FeedCard({
  read,
  icon,
  kind,
  tag,
  match,
  gets,
  name,
  from,
  site,
  description,
  why,
  facts,
  children,
}: {
  read?: boolean;
  icon: IconName;
  kind?: OpportunityKind;
  tag: string;
  match?: string;
  gets: string;
  name: string;
  from?: string;
  site: string;
  description: string;
  why?: string;
  facts?: [IconName, string, string, string?][];
  children: ReactNode;
}) {
  return (
    <li className="feed-card">
      <div className="feed-card__media">
        <div className={`feed-card__image feed-card__image--${read ? "read" : kind}`} aria-hidden="true">
          <Icon name={icon} size={40} />
        </div>
        <p className="feed-card__tags">
          <span className="feed-card__tag">{tag}</span>
          {match ? <span className="feed-card__tag feed-card__tag--match">{match}</span> : null}
        </p>
      </div>
      <div className="feed-card__body">
        <h3 className="feed-card__gets">{gets}</h3>
        <p className="feed-card__name">
          <b>{name}</b>
          {from ? <span>{from}</span> : null}
          <a className="feed-card__visit" href={site} target="_blank" rel="noopener noreferrer" aria-label={F.visitName(name)}>
            {F.visit}
            <Icon name="external-link" size={14} />
          </a>
        </p>
        <p className="feed-card__desc">{description}</p>
        {why ? (
          <p className="feed-card__why">
            <b>{F.whyFits}</b>
            {why}
          </p>
        ) : null}
        {facts?.length ? (
          <dl className="feed-card__facts">
            {facts.map(([factIcon, label, text, more]) => (
              <div key={label}>
                <dt>
                  <Icon name={factIcon} size={16} />
                  <span className="u-visually-hidden">{label}</span>
                </dt>
                <dd>
                  {text}
                  {more ? <small>{more}</small> : null}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="feed-card__actions">{children}</div>
      </div>
    </li>
  );
}
