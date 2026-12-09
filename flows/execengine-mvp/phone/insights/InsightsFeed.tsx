"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Badge } from "@/components/primitives/Badge";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Icon } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { publisherName, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY, PUBLISHER_SITES, READ_FIT, type Opportunity } from "@/mock/eric";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { toggleDeadline, toggleSaved, useHome } from "@/flows/execengine-mvp/store";
import { OpportunityTakeover } from "@/flows/execengine-mvp/phone/home/OpportunityCard";
import { workshopHref } from "@/flows/execengine-mvp/sections";
import { FEED_KINDS, feedOn, type FeedEntry, type FeedKind } from "./feed";

/**
 * Insights & Opportunities on the phone: a feed, not cards. Newest first, each pick
 * stamped with the day and time it came in, three to five a day, a week of them. Filters at the
 * top: All, Read, Pitch, Post, Attend. Each pick says what it is, what it gets her, where it's
 * from, why it fits, and its one action, with Save. A pitch opens in full in a sheet; a read goes straight out to its source.
 */

const F = INSIGHTS_COPY.feed;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const COPY = {
  heading: "Insights & Opportunities",
  lead: "New picks every morning, matched to where you’re heading. Newest first.",
  filters: "Show",
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  minutes: (n: number) => `${n} min read`,
  readIt: "Read it",
  readItName: (title: string) => `Read ${title} (opens in a new tab)`,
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
  saveDeadline: "Save to Upcoming",
  onDeadlines: "In Upcoming",
  saveDeadlineName: (name: string) => `Save to Upcoming: ${name}`,
  close: "Close",
  noneOfKind: (kind: string) => `No ${kind.toLowerCase()} picks this week yet. New ones arrive every morning.`,
  end: "That’s the last seven days. Older picks have left the feed.",
  endNew: "That’s everything since you joined. New picks arrive every morning.",
};


const time = (iso: string) => new Date(`${iso}T00:00:00Z`);
const shortDate = (iso: string) => {
  const d = time(iso);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
// A read with no article here (an earlier one) is put at four minutes.
const minutesOf = (read: BriefingRead) =>
  !read.body.length ? 4 : Math.max(1, Math.ceil(read.body.flat().map((p) => (typeof p === "string" ? p : p.text)).join(" ").split(/\s+/).length / 230));

const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-01-29" → "Fri 29 Jan", as on the desktop's cards. */
const shortDay = (iso: string) => {
  const d = time(iso);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS_SHORT[d.getUTCMonth()]}`;
};

export function InsightsFeed() {
  const home = useHome();
  useDayBar();
  const today = dayDate(home.day);
  // The reviewer's day bar, as on Home: the feed is a week back from the day picked.
  // A link can open the feed already filtered, as Home's View more insights does: `&show=read`.
  const show = useSearchParams().get("show");
  const [kind, setKind] = useState<FeedKind | "all">(() => FEED_KINDS.find((f) => f.id === show)?.id ?? "all");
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
    <div className="ehome efeed efeed--mvp">
      <header className="ehome__head">
        <h1 className="ehome__greeting">{COPY.heading}</h1>
        <p className="ehome__on-tap">{COPY.lead}</p>
      </header>

      <LibraryTabs
        tabs={[{ id: "all", label: COPY.all }, ...FEED_KINDS].map((f) => ({ id: f.id, label: f.label, count: count(f.id as typeof kind) }))}
        value={kind}
        onChange={(id) => setKind(id as typeof kind)}
        label={COPY.filters}
        idBase="efeed-kinds" className="efeed__tabs"
      />
      <div role="tabpanel" id="efeed-kinds-panel" aria-labelledby={`efeed-kinds-tab-${kind}`}>

      {days.length ? (
        <div className="efeed__days">
          {days.map((d) => (
            <section key={d.date} className="efeed__day" aria-labelledby={`efeed-${d.date}`}>
              <h2 className="efeed__date" id={`efeed-${d.date}`}>
                {dayLabel(d.date)}
              </h2>
              <ul className="efeed__list">
                {d.entries.map((e) => (
                  <FeedRow key={`${d.date}-${e.item.id}`} entry={e} onDetails={setDetails} />
                ))}
              </ul>
            </section>
          ))}
          <p className="efeed__end">{home.day < 7 ? COPY.endNew : COPY.end}</p>
        </div>
      ) : (
        <p className="ehome__empty">{COPY.noneOfKind(FEED_KINDS.find((f) => f.id === kind)?.label ?? "")}</p>
      )}
      </div>

      <OpportunityTakeover o={details} onClose={() => setDetails(null)} />

    </div>
  );
}

function FeedRow({
  entry,
  onDetails,
}: {
  entry: FeedEntry;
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
  let why: string;
  let meta: { icon: "clock" | "calendar" | "pin" | "pencil" | "book"; text: string; more?: string }[] = [];
  let link: { text: string; href: string } | undefined;
  let match: string | undefined;
  let actions: React.ReactNode;
  let saveIt: React.ReactNode;

  if (item.kind === "read") {
    const r = item.read;
    title = r.title;
    why = READ_FIT[r.id]?.fit ?? r.reason;
    meta = [
      { icon: "book", text: publisherName(r.publisherId) },
      { icon: "clock", text: COPY.minutes(minutesOf(r)) },
    ];
    actions = (
      <>
        <a className="btn btn--primary btn--sm" href={PUBLISHER_SITES[r.publisherId]} target="_blank" rel="noopener noreferrer" aria-label={COPY.readItName(r.title)}>
          {COPY.readIt}
          <Icon name="external-link" size={14} />
        </a>
      </>
    );
    saveIt = save(r.title);
  } else if (item.kind === "pitch") {
    const o = item.opp;
    const onList = home.deadlines.some((d) => d.id === o.id);
    const isSaved = o.dueOn ? onList : saved;
    title = o.name;
    why = o.fit;
    match = F.matchWord(o.relevance);
    link = { text: F.linkTo[o.pitch](o.from ?? "its site"), href: o.site };
    const today = dayDate(home.day);
    const left = o.dueOn ? daysBetween(today, o.dueOn) : undefined;
    if (o.dueOn && left !== undefined) meta.push({ icon: "clock", text: left <= 0 ? F.dueToday : F.dueOn(shortDay(o.dueOn)), more: left <= 0 ? undefined : F.left(left) });
    else if (o.date) meta.push({ icon: "calendar", text: o.date });
    saveIt = (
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
    );
    actions = (
      <>
        <button type="button" className="link ehome__more ehome-move__more" aria-haspopup="dialog" aria-label={COPY.detailsName(o.name)} onClick={() => onDetails(o)}>
          {COPY.details}
          <Icon name="chevron" size={16} />
        </button>
        {/* Once she has drafted a pitch for it, it reopens that draft. */}
        <Link href={workshopHref({ opp: o.id, from: "insights" })} className="btn btn--primary btn--sm" aria-label={F.pitchName(F.pitch[o.pitch], o.name)}>
          {home.deadlines.some((d) => d.id === o.id && d.drafted) || home.drafts.some((d) => d.opp === o.id) ? F.continueDraft : F.pitch[o.pitch]}
        </Link>
      </>
    );
  } else if (item.kind === "post") {
    const p = item.post;
    title = p.title;
    why = p.why;
    meta = [{ icon: "pencil", text: `${COPY.startFrom}: “${p.opener}”` }];
    actions = (
      <>
        <Link href={workshopHref({ target: "LinkedIn post", from: "insights" })} className="btn btn--primary btn--sm" aria-label={COPY.writeItName(p.title)}>
          {COPY.writeIt}
        </Link>
      </>
    );
    saveIt = save(p.title);
  } else {
    const ev = item.event;
    title = ev.name;
    why = `${ev.value}. ${ev.why}`;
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
      </>
    );
    saveIt = save(ev.name);
  }

  return (
    <li className={`efeed__item efeed__item--${item.kind}`}>
      <p className="efeed__stamp">
        <Badge icon={look.icon}>{look.label}</Badge>
        <time dateTime={entry.on}>{entry.at}</time>
        {saveIt}
      </p>
      <h3 className="efeed__title">{title}</h3>
      {link ? (
        <a className="feed-card__visit" href={link.href} target="_blank" rel="noopener noreferrer">
          {link.text}
          <Icon name="external-link" size={14} />
          <span className="u-visually-hidden">{F.newTab}</span>
        </a>
      ) : null}
      <p className="feed-card__why">
        <b>{match ? `${F.whyFits} · ${match}` : F.whyFits}</b>
        {why}
      </p>
      {meta.length ? (
        <ul className="efeed__meta">
          {meta.map((m) => (
            <li key={m.text}>
              <Icon name={m.icon} size={16} />
              {m.text}
              {m.more ? <span className="efeed__more"> · {m.more}</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="efeed__actions">{actions}</div>
    </li>
  );
}
