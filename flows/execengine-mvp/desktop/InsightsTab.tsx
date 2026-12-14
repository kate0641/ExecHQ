"use client";

import { useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { shortCapsDate } from "@/components/dates";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { OpportunityTakeover } from "@/flows/execengine-mvp/phone/home/OpportunityCard";
import { FEED_KINDS, feedOn, type FeedKind } from "@/flows/execengine-mvp/phone/insights/feed";
import { FeedRow } from "@/flows/execengine-mvp/phone/insights/InsightsFeed";
import { useHome } from "@/flows/execengine-mvp/store";
import { daysBetween } from "@/lib/loop";
import { INSIGHTS_COPY, type Opportunity } from "@/mock/desktop";

const F = INSIGHTS_COPY.feed;
const FEED = {
  how: "New picks every morning, matched to where you’re heading. Newest first.",
  filters: "Show",
  all: "All",
  today: "Today",
  yesterday: "Yesterday",
  end: "That’s the last seven days. Older picks have left the feed.",
  endNew: "That’s everything since you joined. New picks arrive every morning.",
  noneOfKind: (kind: string) => `No ${kind.toLowerCase()} picks this week yet. New ones arrive every morning.`,
};

/**
 * Insights & Opportunities on the desktop: the phone's feed, three across. Each pick is the same
 * medium action card the phone shows (FeedRow), from the same store, so a change to the phone's
 * cards shows here too (designer, 10 Dec: what changes on mobile changes on desktop). More details
 * opens the same sheet; the button goes to the Workshop as on the phone.
 */
export function InsightsTab({ headingId, welcome }: { headingId: string; welcome?: ReactNode }) {
  const home = useHome();
  const today = dayDate(home.day);
  // A link can open it filtered, as Home's View more insights does: `&show=read`.
  const show = useSearchParams().get("show");
  const [kind, setKind] = useState<FeedKind | "all">(() => FEED_KINDS.find((f) => f.id === show)?.id ?? "all");
  const [details, setDetails] = useState<Opportunity | null>(null);
  const week = feedOn(home.day);
  const everything = week.flatMap((d) => d.entries);
  const count = (k: FeedKind | "all") => (k === "all" ? everything.length : everything.filter((e) => e.item.kind === k).length);
  const days = week
    .map((d) => ({ ...d, entries: d.entries.filter((e) => kind === "all" || e.item.kind === kind) }))
    .filter((d) => d.entries.length);
  const dayLabel = (date: string) => {
    const ago = daysBetween(date, today);
    return ago === 0 ? `${FEED.today} · ${shortCapsDate(date)}` : ago === 1 ? `${FEED.yesterday} · ${shortCapsDate(date)}` : shortCapsDate(date);
  };

  return (
    <div className="desk-insights insights-feed">
      {welcome}
      <div className="studio__head">
        <h2 className="desk-panel__heading" id={headingId}>
          Insights & Opportunities
        </h2>
      </div>
      <p className="insights-feed__how">{FEED.how}</p>

      <LibraryTabs
        tabs={[{ id: "all", label: FEED.all }, ...FEED_KINDS].map((f) => ({ id: f.id, label: f.label, count: count(f.id as typeof kind), kind: f.id === "all" ? undefined : f.id }))}
        value={kind}
        onChange={(id) => setKind(id as typeof kind)}
        label={FEED.filters}
        idBase="insights-kinds" className="insights-feed__filters"
      />
      <div role="tabpanel" id="insights-kinds-panel" aria-labelledby={`insights-kinds-tab-${kind}`}>
        {days.length ? (
          <>
            {days.map((d) => (
              <section key={d.date} className="insights-feed__day" aria-labelledby={`feed-day-${d.date}`}>
                <h3 className="efeed__date" id={`feed-day-${d.date}`}>
                  {dayLabel(d.date)}
                </h3>
                <ul className="insights-feed__list list-gap--cards" aria-label={F.feedLabel}>
                  {d.entries.map((e) => (
                    <FeedRow key={`${d.date}-${e.item.id}`} entry={e} onDetails={setDetails} headingLevel={4} />
                  ))}
                </ul>
              </section>
            ))}
            <p className="efeed__end">{home.day < 7 ? FEED.endNew : FEED.end}</p>
          </>
        ) : (
          <p className="desk-section__text">{FEED.noneOfKind(FEED_KINDS.find((f) => f.id === kind)?.label ?? "")}</p>
        )}
      </div>

      <OpportunityTakeover o={details} onClose={() => setDetails(null)} />
    </div>
  );
}
