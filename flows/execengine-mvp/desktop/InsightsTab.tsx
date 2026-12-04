"use client";

import { useSearchParams } from "next/navigation";
import { type Dispatch, type ReactNode, type SetStateAction, useState } from "react";
import { Button } from "@/components/primitives/Button";
import { HOME_COPY, dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { FEED_KINDS, feedOn, type FeedEntry, type FeedKind } from "@/flows/execengine-mvp/phone/insights/feed";
import { useHome } from "@/flows/execengine-mvp/store";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { publisherName, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY as C, OPPORTUNITIES, PUBLISHER_SITES, READ_FIT, type Opportunity, type OpportunityKind, type PitchTarget } from "@/mock/eric";

const F = C.feed;
/** Erik Lite's feed words: its filters, its days and the picks the Main Hub's cards had no kind for. */
const FEED = {
  how: "New picks every morning, matched to where you’re heading, newest first. The feed keeps a week, so save what you want to come back to: reads go to your Content Library, anything with a deadline to Your deadlines. Start a draft for one with a deadline and it goes there too.",
  filters: "Show",
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  end: "That’s the last seven days. Older picks have left the feed.",
  noneOfKind: (kind: string) => `No ${kind.toLowerCase()} picks this week yet. New ones arrive every morning.`,
  came: (kind: string) => `${kind}, came in at`,
  startFrom: "Start from",
  writeIt: "Write the post",
  writeItName: (title: string) => `Write the post: ${title}`,
  visit: "Visit site",
  visitName: (name: string) => `Visit the site for ${name} (opens in a new tab)`,
  when: "When",
  where: "Where",
};
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const shortDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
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

/** About 230 words a minute, rounded up. A read with no article here (an earlier one) is put at
 *  four minutes. */
export const minutes = (read: BriefingRead) => {
  if (!read.body.length) return 4;
  const words = read.body
    .flat()
    .map((part) => (typeof part === "string" ? part : part.text))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 230));
};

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
  onWrite,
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
  /** A post idea's Write the post: the Workshop, set on a LinkedIn post. */
  onWrite: (target: PitchTarget) => void;
  /** The welcome card, on her first visits: on top, since she lands here. */
  welcome?: ReactNode;
  /** What she saved, kept by the page so the Content Library shows it too. */
  saved: readonly string[];
  onToggleSave: (id: string) => void;
  /** Her deadlines, kept by the page so they last across tabs. */
  deadlines: readonly Deadline[];
  onDeadlines: Dispatch<SetStateAction<Deadline[]>>;
}) {
  // The day the reviewer's day bar picks, as on Home and the phone's feed.
  const home = useHome();
  const today = dayDate(home.day);
  // The deadline whose card is open under the strip.
  const [openId, setOpenId] = useState<string | null>(null);

  // Erik Lite's feed, in these cards: a week of picks, newest first, each with the time it came
  // in, and his filters with counts. A link can open it filtered, as Home's View more insights
  // does: `&show=read`.
  const show = useSearchParams().get("show");
  const [kind, setKind] = useState<FeedKind | "all">(() => FEED_KINDS.find((f) => f.id === show)?.id ?? "all");
  const week = feedOn(home.day);
  const everything = week.flatMap((d) => d.entries);
  const count = (k: FeedKind | "all") => (k === "all" ? everything.length : everything.filter((e) => e.item.kind === k).length);
  const days = week
    .map((d) => ({ ...d, entries: d.entries.filter((e) => kind === "all" || e.item.kind === kind) }))
    .filter((d) => d.entries.length);
  const dayLabel = (date: string) => {
    const ago = daysBetween(date, today);
    return ago === 0 ? `${FEED.today} · ${shortDate(date)}` : ago === 1 ? `${FEED.yesterday} · ${shortDate(date)}` : shortDate(date);
  };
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
  function oppCard(o: Opportunity, entry?: FeedEntry) {
    const on = isSaved(o);
    const contact: Fact = ["person", F.facts.contact, o.contact.person ?? o.contact.route, o.contact.person ? o.contact.route : undefined];
    const left = o.dueOn ? daysBetween(today, o.dueOn) : undefined;
    // The deadline is the last fact, nearest the button (Kate 3 Dec), not a block in the foot.
    const deadline: Fact[] =
      o.dueOn && left !== undefined
        ? [["clock", F.facts.deadline, left <= 0 ? F.dueToday : F.dueOn(shortDay(o.dueOn)), left <= 0 ? undefined : F.left(left), left < URGENT_DAYS]]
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
        key={entry ? `${entry.on}-${o.id}` : o.id}
        entry={entry}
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

  /** A pick from the feed, in its card. */
  function card(entry: FeedEntry) {
    const { item } = entry;
    const key = `${entry.on}-${item.id}`;
    const saveIt = (name: string) => {
      const on = saved.includes(item.id);
      return <SaveButton pressed={on} label={on ? F.saved : F.save} name={F.saveName(name)} onClick={() => onToggleSave(item.id)} />;
    };
    if (item.kind === "pitch") return oppCard(item.opp, entry);
    if (item.kind === "read") {
      const read = item.read;
      const fit = READ_FIT[read.id];
      return (
        <FeedCard
          key={key}
          entry={entry}
          read
          icon="book"
          tag={F.readKind(minutes(read))}
          name={read.title}
          link={F.readOn(publisherName(read.publisherId))}
          site={PUBLISHER_SITES[read.publisherId]}
          fit={fit?.fit ?? read.reason}
          facts={fit ? [["target", F.facts.useFor, F.helpsWith(fit.useFor)]] : undefined}
          save={saveIt(read.title)}
        >
          <button type="button" className="btn btn--secondary btn--md" aria-label={F.talkName(read.title)} onClick={onTalk}>
            {F.talk}
          </button>
        </FeedCard>
      );
    }
    if (item.kind === "post") {
      const post = item.post;
      return (
        <FeedCard
          key={key}
          entry={entry}
          icon="linkedin"
          kind="article"
          name={post.title}
          fit={post.why}
          facts={[["pencil", FEED.startFrom, `“${post.opener}”`]]}
          save={saveIt(post.title)}
        >
          <Button aria-label={FEED.writeItName(post.title)} onClick={() => onWrite("LinkedIn post")}>
            {FEED.writeIt}
          </Button>
        </FeedCard>
      );
    }
    const ev = item.event;
    return (
      <FeedCard
        key={key}
        entry={entry}
        icon="calendar"
        kind="event"
        name={ev.name}
        fit={`${ev.value}. ${ev.why}`}
        facts={[
          ["calendar", FEED.when, ev.date],
          ["pin", FEED.where, ev.where],
        ]}
        save={saveIt(ev.name)}
      >
        <a className="btn btn--primary btn--md" href={ev.site} target="_blank" rel="noopener noreferrer" aria-label={FEED.visitName(ev.name)}>
          {FEED.visit}
          <Icon name="external-link" size={16} />
        </a>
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
      <p className="insights-feed__how">{FEED.how}</p>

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

      <fieldset className="efeed__filters insights-feed__filters">
        <legend className="u-visually-hidden">{FEED.filters}</legend>
        {[{ id: "all" as const, label: FEED.all, icon: undefined }, ...FEED_KINDS].map((f) => (
          <button key={f.id} type="button" className="efeed__filter" aria-pressed={kind === f.id} onClick={() => setKind(f.id)}>
            {f.icon ? <Icon name={f.icon} size={16} /> : null}
            {f.label}
            <span className="efeed__count">{count(f.id)}</span>
          </button>
        ))}
      </fieldset>

      {days.length ? (
        <>
          {days.map((d) => (
            <section key={d.date} className="insights-feed__day" aria-labelledby={`feed-day-${d.date}`}>
              <h3 className="efeed__date" id={`feed-day-${d.date}`}>
                {dayLabel(d.date)}
              </h3>
              <ul className="insights-feed__list" aria-label={F.feedLabel}>
                {d.entries.map((e) => card(e))}
              </ul>
            </section>
          ))}
          <p className="efeed__end">{FEED.end}</p>
        </>
      ) : (
        <p className="eric-section__text">{FEED.noneOfKind(FEED_KINDS.find((f) => f.id === kind)?.label ?? "")}</p>
      )}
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
  entry,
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
  /** In the feed: the kind it is and the time it came in, from Erik Lite's feed. */
  entry?: FeedEntry;
  read?: boolean;
  icon: IconName;
  kind?: OpportunityKind;
  /** What she'd do with it, on the picture; none when the stamp already says it. */
  tag?: string;
  match?: string;
  name: string;
  /** The link's words: what she'd do there, and where (Read it on Marlow Management Review). */
  link?: string;
  site?: string;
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
        {tag ? (
          <p className="feed-card__tags">
            <span className="feed-card__tag">{tag}</span>
          </p>
        ) : null}
        {save}
      </div>
      <div className="feed-card__body">
        {entry ? <Stamp entry={entry} /> : null}
        <h4 className="feed-card__name">{name}</h4>
        {link && site ? (
          <p className="feed-card__from">
            <a className="feed-card__visit" href={site} target="_blank" rel="noopener noreferrer">
              {link}
              <Icon name="external-link" size={14} />
              <span className="u-visually-hidden">{F.newTab}</span>
            </a>
          </p>
        ) : null}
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

/** What kind of pick it is and the time it came in, over its name, as Erik Lite's feed stamps it. */
function Stamp({ entry }: { entry: FeedEntry }) {
  const look = FEED_KINDS.find((k) => k.id === entry.item.kind)!;
  return (
    <p className="efeed__stamp feed-card__stamp">
      <span className={`efeed__kind efeed__kind--${entry.item.kind}`}>
        <Icon name={look.icon} size={14} />
        <span className="u-visually-hidden">{FEED.came(look.label)}</span>
        <span aria-hidden="true">{look.label}</span>
      </span>
      <time dateTime={entry.on}>{entry.at}</time>
    </p>
  );
}
