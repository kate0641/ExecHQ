"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/primitives/Button";
import { Sheet } from "@/components/layout/Sheet";
import { Icon } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { publisherName, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY, PUBLISHER_SITES, type Opportunity } from "@/mock/eric";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { toggleDeadline, toggleSaved, useHome } from "@/flows/execengine-mvp/store";
import { OpportunityTakeover } from "@/flows/execengine-mvp/phone/home/OpportunityCard";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { FEED_KINDS, feedOn, type FeedEntry, type FeedKind } from "./feed";

/**
 * Insights & Opportunities on the phone: a feed, not cards. Newest first, each pick
 * stamped with the day and time it came in, three to five a day, a week of them. Filters at the
 * top: All, Read, Pitch, Post, Attend. Each pick says what it is, what it gets her, where it's
 * from, why it fits, and its one action, with Save. A read or a pitch opens in full in a sheet.
 */

const F = INSIGHTS_COPY.feed;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COPY = {
  eyebrow: "Insights & Opportunities",
  heading: "Your feed",
  lead: "New picks every morning, matched to where you’re heading. Newest first.",
  filters: "Show",
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  minutes: (n: number) => `${n} min read`,
  readIt: "Read it",
  readItName: (title: string) => `Read it: ${title}`,
  details: "More details",
  detailsName: (name: string) => `More details: ${name}`,
  writeIt: "Write the post",
  writeItName: (title: string) => `Write the post: ${title}`,
  startFrom: "Start from",
  visit: "Visit site",
  visitName: (name: string) => `Visit the site for ${name} (opens in a new tab)`,
  save: "Save to Library",
  saved: "In your Library",
  saveName: (name: string) => `Save to Library: ${name}`,
  saveDeadline: "Save to My Deadlines",
  onDeadlines: "On My Deadlines",
  saveDeadlineName: (name: string) => `Save to My Deadlines: ${name}`,
  close: "Close",
  noneOfKind: (kind: string) => `No ${kind.toLowerCase()} picks this week yet. New ones arrive every morning.`,
  end: "That’s the last seven days. Older picks have left the feed.",
  fullArticle: "Read the full article",
};


const time = (iso: string) => new Date(`${iso}T00:00:00Z`);
const shortDate = (iso: string) => {
  const d = time(iso);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
// A read with no article here (an earlier one) is put at four minutes.
const minutesOf = (read: BriefingRead) =>
  !read.body.length ? 4 : Math.max(1, Math.ceil(read.body.flat().map((p) => (typeof p === "string" ? p : p.text)).join(" ").split(/\s+/).length / 230));

export function InsightsFeed() {
  const home = useHome();
  useDayBar();
  const today = dayDate(home.day);
  // The reviewer's day bar, as on Home: the feed is a week back from the day picked.
  // A link can open the feed already filtered, as Home's View more insights does: `&show=read`.
  const show = useSearchParams().get("show");
  const [kind, setKind] = useState<FeedKind | "all">(() => FEED_KINDS.find((f) => f.id === show)?.id ?? "all");
  const [reading, setReading] = useState<BriefingRead | null>(null);
  const [details, setDetails] = useState<Opportunity | null>(null);
  const days = feedOn(home.day)
    .map((d) => ({ ...d, entries: d.entries.filter((e) => kind === "all" || e.item.kind === kind) }))
    .filter((d) => d.entries.length);
  const all = feedOn(home.day).flatMap((d) => d.entries);
  const count = (k: FeedKind | "all") => (k === "all" ? all.length : all.filter((e) => e.item.kind === k).length);

  const dayLabel = (date: string) => {
    const ago = daysBetween(date, today);
    return ago === 0 ? `${COPY.today} · ${shortDate(date)}` : ago === 1 ? `${COPY.yesterday} · ${shortDate(date)}` : shortDate(date);
  };

  return (
    <div className="ehome efeed">
      <header className="ehome__head">
        <p className="ehome__eyebrow">
          <Icon name="lightbulb" size={16} />
          {COPY.eyebrow}
        </p>
        <h1 className="ehome__greeting">{COPY.heading}</h1>
        <p className="ehome__on-tap">{COPY.lead}</p>
      </header>

      <fieldset className="efeed__filters">
        <legend className="u-visually-hidden">{COPY.filters}</legend>
        {[{ id: "all" as const, label: COPY.all, icon: undefined }, ...FEED_KINDS].map((f) => (
          <button key={f.id} type="button" className="efeed__filter" aria-pressed={kind === f.id} onClick={() => setKind(f.id)}>
            {f.icon ? <Icon name={f.icon} size={16} /> : null}
            {f.label}
            <span className="efeed__count">{count(f.id)}</span>
          </button>
        ))}
      </fieldset>

      {days.length ? (
        <div className="efeed__days">
          {days.map((d) => (
            <section key={d.date} className="efeed__day" aria-labelledby={`efeed-${d.date}`}>
              <h2 className="efeed__date" id={`efeed-${d.date}`}>
                {dayLabel(d.date)}
              </h2>
              <ul className="efeed__list">
                {d.entries.map((e) => (
                  <FeedRow key={`${d.date}-${e.item.id}`} entry={e} onRead={setReading} onDetails={setDetails} />
                ))}
              </ul>
            </section>
          ))}
          <p className="efeed__end">{COPY.end}</p>
        </div>
      ) : (
        <p className="ehome__empty">{COPY.noneOfKind(FEED_KINDS.find((f) => f.id === kind)?.label ?? "")}</p>
      )}

      <OpportunityTakeover o={details} onClose={() => setDetails(null)} />

      <Sheet open={reading !== null} onClose={() => setReading(null)} label={reading?.title ?? ""} className="ehome-sheet">
        {reading ? (
          <>
            <button type="button" className="ehome-sheet__close" onClick={() => setReading(null)}>
              <Icon name="close" size={20} />
              <span className="u-visually-hidden">{COPY.close}</span>
            </button>
            <article className="efeed-read">
              <p className="efeed__kind efeed__kind--read">
                <Icon name="book" size={14} />
                {FEED_KINDS[0].label} · {minutesOf(reading)} min
              </p>
              <h2 className="efeed-read__title">{reading.title}</h2>
              <p className="efeed__source">{publisherName(reading.publisherId)}</p>
              <p className="efeed-read__standfirst">{reading.standfirst}</p>
              <blockquote className="efeed-read__passage">“{reading.passage}”</blockquote>
              <p className="feed-card__why">
                <b>{F.whyFits}</b>
                {reading.reason}
              </p>
              <a
                className="btn btn--primary btn--md"
                href={PUBLISHER_SITES[reading.publisherId]}
                target="_blank"
                rel="noopener noreferrer"
              >
                {COPY.fullArticle}
                <Icon name="external-link" size={16} />
              </a>
            </article>
          </>
        ) : null}
      </Sheet>
    </div>
  );
}

function FeedRow({
  entry,
  onRead,
  onDetails,
}: {
  entry: FeedEntry;
  onRead: (read: BriefingRead) => void;
  onDetails: (o: Opportunity) => void;
}) {
  const home = useHome();
  const { item } = entry;
  const look = FEED_KINDS.find((k) => k.id === item.kind)!;
  const saved = home.saved.includes(item.id);

  const save = (name: string) => (
    <button
      type="button"
      className="feed-card__icon efeed__save"
      title={saved ? COPY.saved : COPY.save}
      aria-label={COPY.saveName(name)}
      aria-pressed={saved}
      onClick={() => toggleSaved(item.id)}
    >
      <Icon name="bookmark" size={18} />
    </button>
  );

  let title: string;
  let source: string | undefined;
  let why: string;
  let meta: { icon: "clock" | "calendar" | "pin" | "pencil"; text: string }[] = [];
  let match: string | undefined;
  let actions: React.ReactNode;

  if (item.kind === "read") {
    const r = item.read;
    title = r.title;
    source = publisherName(r.publisherId);
    why = r.reason;
    meta = [{ icon: "clock", text: COPY.minutes(minutesOf(r)) }];
    actions = (
      <>
        <Button size="sm" aria-haspopup="dialog" aria-label={COPY.readItName(r.title)} onClick={() => onRead(r)}>
          {COPY.readIt}
        </Button>
        {save(r.title)}
      </>
    );
  } else if (item.kind === "pitch") {
    const o = item.opp;
    const onList = home.deadlines.some((d) => d.id === o.id);
    const isSaved = o.dueOn ? onList : saved;
    title = o.name;
    why = o.why;
    match = F.matchWord(o.relevance);
    if (o.deadline) meta.push({ icon: "clock", text: o.deadline });
    else if (o.date) meta.push({ icon: "calendar", text: o.date });
    actions = (
      <>
        <Link href={`${sectionHref("advisor")}&opp=${o.id}`} className="btn btn--primary btn--sm" aria-label={F.pitchName(F.pitch[o.pitch], o.name)}>
          {F.pitch[o.pitch]}
        </Link>
        <button
          type="button"
          className="feed-card__icon efeed__save"
          title={o.dueOn ? (isSaved ? COPY.onDeadlines : COPY.saveDeadline) : isSaved ? COPY.saved : COPY.save}
          aria-label={o.dueOn ? COPY.saveDeadlineName(o.name) : COPY.saveName(o.name)}
          aria-pressed={isSaved}
          onClick={() => (o.dueOn ? toggleDeadline(o.id) : toggleSaved(o.id))}
        >
          <Icon name={o.dueOn ? "calendar" : "bookmark"} size={18} />
        </button>
        <button type="button" className="link ehome__more ehome-move__more" aria-haspopup="dialog" aria-label={COPY.detailsName(o.name)} onClick={() => onDetails(o)}>
          {COPY.details}
          <Icon name="chevron" size={16} />
        </button>
      </>
    );
  } else if (item.kind === "post") {
    const p = item.post;
    title = p.title;
    why = p.why;
    meta = [{ icon: "pencil", text: `${COPY.startFrom}: “${p.opener}”` }];
    actions = (
      <>
        <Link href={`${sectionHref("advisor")}&target=${encodeURIComponent("LinkedIn post")}`} className="btn btn--primary btn--sm" aria-label={COPY.writeItName(p.title)}>
          {COPY.writeIt}
        </Link>
        {save(p.title)}
      </>
    );
  } else {
    const ev = item.event;
    title = ev.name;
    why = ev.why;
    meta = [
      { icon: "calendar", text: ev.date },
      { icon: "pin", text: ev.where },
    ];
    actions = (
      <>
        <a className="btn btn--primary btn--sm" href={ev.site} target="_blank" rel="noopener noreferrer" aria-label={COPY.visitName(ev.name)}>
          {COPY.visit}
          <Icon name="external-link" size={14} />
        </a>
        {save(ev.name)}
      </>
    );
  }

  return (
    <li className={`efeed__item efeed__item--${item.kind}`}>
      <p className="efeed__stamp">
        <span className={`efeed__kind efeed__kind--${item.kind}`}>
          <Icon name={look.icon} size={14} />
          {look.label}
        </span>
        <time dateTime={entry.on}>{entry.at}</time>
        {match ? <span className="efeed__match">{match}</span> : null}
      </p>
      <h3 className="efeed__title">{title}</h3>
      {source ? <p className="efeed__source">{source}</p> : null}
      <p className="feed-card__why">
        <b>{F.whyFits}</b>
        {why}
      </p>
      {meta.length ? (
        <ul className="efeed__meta">
          {meta.map((m) => (
            <li key={m.text}>
              <Icon name={m.icon} size={14} />
              {m.text}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="efeed__actions">{actions}</div>
    </li>
  );
}
