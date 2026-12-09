"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { FeedCard } from "@/components/insights/FeedCard";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Icon } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { publisherName, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY, PUBLISHER_SITES, READ_FIT, type Opportunity } from "@/mock/eric";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { toggleSaved, useHome } from "@/flows/execengine-mvp/store";
import { OpportunityCard, OpportunityTakeover } from "@/flows/execengine-mvp/phone/home/OpportunityCard";
import { photoOf } from "@/flows/execengine-mvp/photos";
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
  publishedIn: "Published in",
  eventOn: "When",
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
    <div className="ehome ehome--mvp efeed efeed--mvp">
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

/* Each pick is Home's card (8 Dec): the same picture band, Save at its top right, name, byline and
 * why it fits, with the feed's stamp (its kind and the time it came in) over the name. A pitch is
 * Home's opportunity card itself; a read, a post and an event are the same FeedCard. */
const TONE: Record<Exclude<FeedKind, "pitch">, string> = { read: "read", post: "article", attend: "event" };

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
  const stamp = { icon: look.icon, label: look.label, time: entry.at, dateTime: entry.on };

  if (item.kind === "pitch") {
    const o = item.opp;
    return <OpportunityCard as="li" o={o} stamp={stamp} why={o.fit} fold from="insights" onDetails={onDetails} />;
  }

  const save = (name: string) => (
    <button
      type="button"
      className="feed-card__save"
      title={saved ? COPY.saved : COPY.save}
      aria-label={COPY.saveName(name)}
      aria-pressed={saved}
      onClick={() => toggleSaved(item.id)}
    >
      <Icon name="bookmark" size={24} />
    </button>
  );
  const line = (icon: "clock" | "pin", text: string) => (
    <p className="ehome-move__date">
      <Icon name={icon} size={16} />
      {text}
    </p>
  );

  let name: string;
  let why: string;
  let photo: string | undefined;
  let byline: { icon: "book" | "calendar" | "pencil"; text: string; srLabel: string };
  let under: React.ReactNode = null;
  let action: React.ReactNode;

  if (item.kind === "read") {
    const r = item.read;
    name = r.title;
    why = READ_FIT[r.id]?.fit ?? r.reason;
    photo = photoOf(r.id);
    byline = { icon: "book", text: publisherName(r.publisherId), srLabel: COPY.publishedIn };
    under = line("clock", COPY.minutes(minutesOf(r)));
    action = (
      <a className="btn btn--primary btn--md" href={PUBLISHER_SITES[r.publisherId]} target="_blank" rel="noopener noreferrer" aria-label={COPY.readItName(r.title)}>
        {COPY.readIt}
        <Icon name="external-link" size={14} />
      </a>
    );
  } else if (item.kind === "post") {
    const p = item.post;
    name = p.title;
    why = p.why;
    byline = { icon: "pencil", text: `${COPY.startFrom}: “${p.opener}”`, srLabel: "" };
    action = (
      <Link href={workshopHref({ target: "LinkedIn post", from: "insights" })} className="btn btn--primary btn--md" aria-label={COPY.writeItName(p.title)}>
        {COPY.writeIt}
      </Link>
    );
  } else {
    const ev = item.event;
    name = ev.name;
    why = `${ev.value}. ${ev.why}`;
    byline = { icon: "calendar", text: ev.date, srLabel: COPY.eventOn };
    under = line("pin", ev.where);
    action = (
      <a className="btn btn--primary btn--md" href={ev.site} target="_blank" rel="noopener noreferrer" aria-label={COPY.visitName(ev.name)}>
        {COPY.visit}
        <Icon name="external-link" size={14} />
      </a>
    );
  }

  return (
    <FeedCard
      as="li"
      className={`ehome-move efeed__card efeed__card--${item.kind}`}
      picture={{ icon: look.icon, tone: TONE[item.kind], photo, className: "ehome-move__image" }}
      corner={save(name)}
      stamp={stamp}
      name={name}
      byline={byline}
      underByline={under}
      size="large"
      why={{ label: F.whyFits, text: why, fold: true }}
      actions={action}
    />
  );
}
