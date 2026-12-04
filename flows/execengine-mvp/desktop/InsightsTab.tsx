"use client";

import { type Dispatch, type ReactNode, type SetStateAction, useState } from "react";
import { Button } from "@/components/primitives/Button";
import { HOME_COPY } from "@/flows/execengine-mvp/phone/home/home-days";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { publisherName, TODAYS_READS, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY as C, OPPORTUNITIES, PUBLISHER_SITES, READ_FIT, type Opportunity, type OpportunityKind } from "@/mock/eric";

const F = C.feed;
/** How many cards the feed shows at once: six, in a grid two across and three down (Kate 3 Dec). */
const AT_ONCE = 6;
const KIND_ICON: Record<OpportunityKind, IconName> = { event: "calendar", podcast: "mic", article: "document" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-15" → ["Jan", 15]. */
const monthDay = (iso: string): [string, number] => {
  const d = new Date(`${iso}T00:00:00Z`);
  return [MONTHS[d.getUTCMonth()], d.getUTCDate()];
};
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** "2027-01-15" → "Fri 15 Jan": no year, since a deadline in the feed is never more than months off. */
const shortDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
/** Under two weeks to go, the deadline line turns bold. */
const URGENT_DAYS = 14;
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

/** Save, a round icon button at the top right of a card's picture, with its words in a tooltip
 *  and for screen readers. Pressed shows filled. */
function SaveButton({
  label,
  name,
  pressed,
  onClick,
}: {
  /** What it says on hover. */
  label: string;
  /** What it says to a screen reader, naming the card. */
  name: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button type="button" className="feed-card__save" title={label} aria-label={name} aria-pressed={pressed} onClick={onClick}>
      <Icon name="bookmark" size={18} />
    </button>
  );
}

/** An opportunity she put on her deadlines, saved or by starting a draft for it. `done` is kept for
 *  the box; the strip does not show it. */
export type Deadline = { id: string; done: boolean; drafted?: boolean };

/**
 * Insights & Opportunities as a feed, like the Briefing (Eric 2 Dec; option A, Kate 2 Dec). Six
 * cards at once in a grid two across, no filters (option A, Kate 3 Dec): the opportunities
 * matched to her goals and today's reads, taking turns, best match first. A note under the heading
 * says what to do here and how it works, and Your deadlines runs as a strip above the grid. Every
 * pick is there for the day it arrives, deadline or not (Kate 3 Dec): new ones arrive every
 * morning, and she can't dismiss one. Every card shows everything (see FeedCard), with one
 * link out, to the thing itself, and one button that stays in ExecEngine: an opportunity's says what
 * the Growth Advisor will draft (Draft my proposal), a read's is Talk it through. Saving keeps the
 * card in the feed for the day, marked saved: a read, or an opportunity with no deadline, goes to the
 * Content Library; one with a deadline goes to Your deadlines, and so does one she starts a draft
 * for. In the strip, one with a draft started opens the draft; one without opens its card under it. ExecEngine finds the sources itself, so there is no list of them.
 */
export function InsightsTab({
  headingId,
  onPitch,
  onTalk,
  welcome,
  saved,
  onToggleSave,
  deadlines,
  onDeadlines,
}: {
  headingId: string;
  /** Draft for an opportunity: the Pitch Builder opens filled in from it. */
  onPitch: (o: Opportunity) => void;
  /** A read's Talk it through: opens the Growth Advisor. */
  onTalk: () => void;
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
  // The deadline whose card is open under the strip.
  const [openId, setOpenId] = useState<string | null>(null);

  // Today's picks. In the product each lasts the day it arrives; here there is one day, so the
  // picks are fixed, best match first. An opportunity whose deadline has passed is never picked.
  const opps = OPPORTUNITIES.filter((o) => !o.dueOn || o.dueOn >= loop.today).sort((a, b) => b.relevance - a.relevance);
  // An opportunity and a read take turns, the best opportunity first, six in all.
  const items: Item[] = [];
  opps.forEach((opp, i) => {
    items.push({ opp });
    if (TODAYS_READS[i]) items.push({ read: TODAYS_READS[i] });
  });
  items.splice(AT_ONCE);
  // Her deadlines, soonest first.
  // One she marked submitted has left for Awaiting Feedback on Home (Erik's, Kate 4 Dec).
  const mine = deadlines
    .filter((d) => !d.done)
    .map((d) => OPPORTUNITIES.find((o) => o.id === d.id))
    .filter((o): o is Opportunity => Boolean(o))
    .sort((a, b) => time(a.dueOn) - time(b.dueOn));
  const onList = (id: string) => deadlines.some((d) => d.id === id);
  // Saving an opportunity: one with a deadline goes to Your deadlines, one without to the Library.
  const isSaved = (o: Opportunity) => (o.deadline ? onList(o.id) : saved.includes(o.id));
  const toggleDeadline = (id: string) => {
    if (openId === id) setOpenId(null);
    onDeadlines((all) => (all.some((d) => d.id === id) ? all.filter((d) => d.id !== id) : [...all, { id, done: false }]));
  };
  // Drafting a pitch for one with a deadline puts it on Your deadlines, marked as started (Kate 3 Dec).
  const draft = (o: Opportunity) => {
    if (o.deadline)
      onDeadlines((all) =>
        all.some((d) => d.id === o.id) ? all.map((d) => (d.id === o.id ? { ...d, drafted: true } : d)) : [...all, { id: o.id, done: false, drafted: true }]
      );
    onPitch(o);
  };
  /** Sent: it leaves the strip for Awaiting Feedback on Home, where she can log how it went. */
  const markSubmitted = (id: string) => {
    if (openId === id) setOpenId(null);
    onDeadlines((all) => all.map((d) => (d.id === id ? { ...d, done: true } : d)));
  };
  const isDrafted = (id: string) => deadlines.some((d) => d.id === id && d.drafted);
  const open = openId ? mine.find((o) => o.id === openId) : undefined;

  /** An opportunity's card: in the feed, and on its own under the strip. */
  function oppCard(o: Opportunity) {
    const on = isSaved(o);
    const contact: Fact = ["person", F.facts.contact, o.contact.person ?? o.contact.route, o.contact.person ? o.contact.route : undefined];
    const days = o.dueOn ? daysBetween(loop.today, o.dueOn) : undefined;
    // The deadline is the last fact, nearest the button (Kate 3 Dec), not a block in the foot.
    const deadline: Fact[] =
      o.dueOn && days !== undefined
        ? [["clock", F.facts.deadline, days <= 0 ? F.dueToday : F.dueOn(shortDay(o.dueOn)), days <= 0 ? undefined : F.left(days), days < URGENT_DAYS]]
        : [];
    const facts: Fact[] = o.post
      ? [
          ["person", F.facts.by, o.post.by, o.post.posted],
          ["message", F.facts.comments, o.post.comments, o.post.commenters],
          ["clock", F.facts.live, o.post.live, o.post.replyBy],
        ]
      : o.show
        ? [["mic", F.facts.show, o.show.cadence], ["people", F.facts.listeners, o.show.listeners], contact]
        : ([["calendar", F.facts.when, o.date], ["pin", F.facts.where, o.where], contact] as [IconName, string, string | undefined, string?, boolean?][]).filter(
            (f): f is Fact => Boolean(f[2])
          );
    facts.push(...deadline);
    return (
      <FeedCard
        key={o.id}
        icon={KIND_ICON[o.kind]}
        kind={o.kind}
        tag={F.doTag[o.pitch]}
        match={F.matchWord(o.relevance)}
        name={o.name}
        link={F.linkTo[o.pitch](o.from ?? new URL(o.site).host)}
        site={o.site}
        fit={o.fit}
        facts={facts}
        save={
          <SaveButton
            pressed={on}
            label={o.deadline ? (on ? F.onDeadlines : F.saveDeadline) : on ? F.saved : F.save}
            name={o.deadline ? F.saveDeadlineName(o.name) : F.saveName(o.name)}
            onClick={() => (o.deadline ? toggleDeadline(o.id) : onToggleSave(o.id))}
          />
        }
      >
        <Button aria-label={F.pitchName(F.pitch[o.pitch], o.name)} onClick={() => draft(o)}>
          {isDrafted(o.id) ? F.continueDraft : F.pitch[o.pitch]}
        </Button>
      </FeedCard>
    );
  }

  return (
    <div className="eric-insights insights-feed">
      {welcome}
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Insights & Opportunities
        </h2>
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
                  {isDrafted(o.id) ? (
                    <button type="button" className="feed-deadline-strip__open" onClick={() => onPitch(o)}>
                      {o.dueOn ? <b>{`${month} ${day}`}</b> : null}
                      <span>{o.name}</span>
                      <span className="feed-deadline-strip__started">{F.draftStarted}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="feed-deadline-strip__open"
                      aria-expanded={openId === o.id}
                      aria-controls="feed-deadline-card"
                      onClick={() => setOpenId((id) => (id === o.id ? null : o.id))}
                    >
                      {o.dueOn ? <b>{`${month} ${day}`}</b> : null}
                      <span>{o.name}</span>
                      <Icon name={openId === o.id ? "chevron-up" : "chevron-down"} size={16} />
                    </button>
                  )}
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
        {open ? (
          <div className="feed-deadline-strip__card" id="feed-deadline-card">
            <ul aria-label={F.deadlineCard(open.name)}>{oppCard(open)}</ul>
            <div className="ehome-deadline__actions">
              <Button variant="secondary" size="sm" onClick={() => markSubmitted(open.id)} aria-label={HOME_COPY.markSubmittedName(open.name)}>
                {HOME_COPY.markSubmitted}
              </Button>
              <button type="button" className="link" onClick={() => toggleDeadline(open.id)} aria-label={HOME_COPY.removeName(open.name)}>
                {HOME_COPY.remove}
              </button>
            </div>
          </div>
        ) : null}
      </section>

      <ul className="insights-feed__list" aria-label={F.feedLabel}>
        {items.map((item) => {
          if ("read" in item) {
            const read = item.read;
            const fit = READ_FIT[read.id];
            const publisher = publisherName(read.publisherId);
            const on = saved.includes(read.id);
            return (
              <FeedCard
                key={read.id}
                read
                icon="book"
                tag={F.readKind(minutes(read))}
                name={read.title}
                link={F.readOn(publisher)}
                site={PUBLISHER_SITES[read.publisherId]}
                fit={fit?.fit ?? read.reason}
                facts={fit ? [["target", F.facts.useFor, F.helpsWith(fit.useFor)]] : undefined}
                save={<SaveButton pressed={on} label={on ? F.saved : F.save} name={F.saveName(read.title)} onClick={() => onToggleSave(read.id)} />}
              >
                <button type="button" className="btn btn--secondary btn--md" aria-label={F.talkName(read.title)} onClick={onTalk}>
                  {F.talk}
                </button>
              </FeedCard>
            );
          }
          return oppCard(item.opp);
        })}
      </ul>
    </div>
  );
}

/** A fact on a card, on one line (option A, Kate 3 Dec): its icon, its label for screen readers,
 *  the fact, its less important half, in grey after it, and whether it's urgent (a close deadline). */
type Fact = [IconName, string, string, string?, boolean?];

/**
 * One pick, with nothing hidden (Kate 3 Dec): its picture, with what she'd do with it (Speak, Be a
 * guest, Read) at the top left and Save at the top right; its name as the heading; one link to the
 * thing itself, saying what she'd do there and where; one green box with what it gets her and why it fits, as
 * one sentence, headed with how well it matches; its facts, one line each with an icon; the
 * deadline last among them; then its one button at the bottom right.
 */
function FeedCard({
  read,
  icon,
  kind,
  tag,
  match,
  name,
  link,
  site,
  fit,
  facts,
  save,
  children,
}: {
  read?: boolean;
  icon: IconName;
  kind?: OpportunityKind;
  tag: string;
  match?: string;
  name: string;
  /** The link's words: what she'd do there, and where (Read it on Marlow Management Review). */
  link: string;
  site: string;
  fit: string;
  facts?: Fact[];
  save: ReactNode;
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
        </p>
        {save}
      </div>
      <div className="feed-card__body">
        <h3 className="feed-card__name">{name}</h3>
        <p className="feed-card__from">
          <a className="feed-card__visit" href={site} target="_blank" rel="noopener noreferrer">
            {link}
            <Icon name="external-link" size={14} />
            <span className="u-visually-hidden">{F.newTab}</span>
          </a>
        </p>
        <p className="feed-card__why">
          <b>{match ? `${F.whyFits} · ${match}` : F.whyFits}</b>
          {fit}
        </p>
        {facts?.length ? (
          <dl className="feed-card__facts">
            {facts.map(([factIcon, label, text, more, urgent]) => (
              <div key={label} className={urgent ? "feed-card__urgent" : undefined}>
                <dt>
                  <Icon name={factIcon} size={16} />
                  <span className="u-visually-hidden">{label}</span>
                </dt>
                <dd>
                  {text}
                  {more ? <span className="feed-card__more">{` · ${more}`}</span> : null}
                </dd>
              </div>
            ))}
          </dl>
        ) : null}
        <div className="feed-card__actions">
          {children}
        </div>
      </div>
    </li>
  );
}
