"use client";

import Link from "next/link";
import { useState } from "react";
import { shortCapsDate } from "@/components/dates";
import { Select } from "@/components/form/Select";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { useBriefing } from "@/lib/briefing-store";
import { useLoop } from "@/lib/loop-store";
import { conceptHref } from "@/lib/manifest";
import { publisherName, SUGGESTED_PUBLISHERS, TODAYS_READS, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY as C, OPPORTUNITIES, type Opportunity, type OpportunityKind, type PitchTarget } from "@/mock/eric";

const ALL = "all";
const KINDS: readonly OpportunityKind[] = ["event", "podcast", "article"];
const TABS = "eric-opportunities";
const O = C.opportunities;
const F = C.feed;
const KIND_ICON: Record<OpportunityKind, IconName> = { event: "calendar", podcast: "mic", article: "document" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2027-01-15" → ["Jan", 15]. */
const monthDay = (iso: string): [string, number] => {
  const d = new Date(`${iso}T00:00:00Z`);
  return [MONTHS[d.getUTCMonth()], d.getUTCDate()];
};
const dueShort = (iso: string) => monthDay(iso).join(" ");
const time = (iso?: string) => (iso ? new Date(`${iso}T00:00:00Z`).getTime() : Infinity);

/** About 230 words a minute, rounded up. */
const minutes = (read: BriefingRead) => {
  const words = read.body
    .flat()
    .map((part) => (typeof part === "string" ? part : part.text))
    .join(" ")
    .split(/\s+/).length;
  return Math.max(1, Math.ceil(words / 230));
};

type Item = { read: BriefingRead } | { opp: Opportunity };

function SaveButton({ saved, title, onToggle }: { saved: boolean; title: string; onToggle: () => void }) {
  return (
    <Button variant="secondary" size="sm" aria-pressed={saved} aria-label={F.saveName(title)} onClick={onToggle}>
      <Icon name="bookmark" size={16} />
      {saved ? F.saved : F.save}
    </Button>
  );
}

/**
 * Insights & Opportunities as a feed, like the Briefing (Eric 2 Dec; option A, Kate 2 Dec). Today's
 * reads from her sources and the opportunities matched to her goals in one ranked list, each card
 * saying why it is there. An opportunity shows its deadline and match, opens to its details and
 * contact, and has Pitch this, which opens Growth Advisor on the right target, and Save. At the
 * right: deadlines coming up, her sources, and what she has saved.
 */
export function InsightsTab({
  headingId,
  initialKind,
  onPitch,
  saved,
  onToggleSave,
}: {
  headingId: string;
  initialKind?: OpportunityKind;
  onPitch: (target: PitchTarget) => void;
  /** What she saved, kept by the page so the Content Library shows it too. */
  saved: readonly string[];
  onToggleSave: (id: string) => void;
}) {
  const loop = useLoop();
  const chosen = useBriefing().publishers;
  const sources = chosen?.length ? chosen : SUGGESTED_PUBLISHERS;
  const briefing = conceptHref("daily-briefing", "concept-2");
  const [kind, setKind] = useState<string>(initialKind ?? ALL);
  const [sort, setSort] = useState<"match" | "deadline">("match");
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggleSave = onToggleSave;

  const opps = OPPORTUNITIES.filter((o) => kind === ALL || o.kind === kind).sort((a, b) =>
    sort === "deadline" ? time(a.dueOn) - time(b.dueOn) || b.relevance - a.relevance : b.relevance - a.relevance
  );
  // Like the Briefing: with everything shown, a read and an opportunity take turns until the reads run out.
  const items: Item[] = [];
  if (kind === ALL) {
    opps.forEach((opp, i) => {
      if (TODAYS_READS[i]) items.push({ read: TODAYS_READS[i] });
      items.push({ opp });
    });
  } else {
    opps.forEach((opp) => items.push({ opp }));
  }
  const upcoming = OPPORTUNITIES.filter((o) => o.dueOn).sort((a, b) => time(a.dueOn) - time(b.dueOn));
  const titleOf = (id: string) => TODAYS_READS.find((r) => r.id === id)?.title ?? OPPORTUNITIES.find((o) => o.id === id)?.name ?? id;

  return (
    <div className="eric-insights insights-feed">
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Insights & Opportunities
        </h2>
        <p className="eric-section__text">{F.lead(shortCapsDate(loop.today), sources.length)}</p>
      </div>

      <div className="insights-feed__controls">
        <LibraryTabs
          tabs={[
            { id: ALL, label: O.all, count: OPPORTUNITIES.length + TODAYS_READS.length },
            ...KINDS.map((k) => ({ id: k, label: O.kinds[k], count: OPPORTUNITIES.filter((o) => o.kind === k).length })),
          ]}
          value={kind}
          onChange={setKind}
          label={F.show}
          idBase={TABS}
        />
        <div className="insights-feed__sort">
          <Select
            label={F.sortLabel}
            options={[F.sorts.match, F.sorts.deadline]}
            value={sort === "match" ? F.sorts.match : F.sorts.deadline}
            onChange={(e) => setSort(e.target.value === F.sorts.deadline ? "deadline" : "match")}
          />
        </div>
      </div>

      <div className="insights-feed__grid">
        <div role="tabpanel" id={`${TABS}-panel`} aria-labelledby={`${TABS}-tab-${kind}`}>
          <ul className="insights-feed__list" aria-label={F.feedLabel}>
            {items.map((item) =>
              "read" in item ? (
                <li key={item.read.id} className="feed-item">
                  <span className="feed-item__kind feed-item__kind--read" aria-hidden="true">
                    <Icon name="book" size={24} />
                  </span>
                  <div className="feed-item__body">
                    <p className="eric-signal__label">
                      {F.readKind} · {publisherName(item.read.publisherId)} · {F.minutes(minutes(item.read))}
                    </p>
                    <h3 className="feed-item__title feed-item__title--read">{item.read.title}</h3>
                    <p className="eric-section__text">{item.read.standfirst}</p>
                    <p className="feed-item__why">{item.read.reason}</p>
                    <div className="feed-item__actions">
                      <Link href={briefing} className="btn btn--secondary btn--sm" aria-label={F.readItName(item.read.title)}>
                        {F.readIt}
                      </Link>
                      <SaveButton saved={saved.includes(item.read.id)} title={item.read.title} onToggle={() => toggleSave(item.read.id)} />
                    </div>
                  </div>
                </li>
              ) : (
                <li key={item.opp.id} className="feed-item">
                  <span className="feed-item__kind" aria-hidden="true">
                    <Icon name={KIND_ICON[item.opp.kind]} size={24} />
                  </span>
                  <div className="feed-item__body">
                    <div className="feed-item__top">
                      <p className="eric-signal__label">
                        {[O.kindShort[item.opp.kind], item.opp.date, item.opp.where].filter(Boolean).join(" · ")}
                      </p>
                      <span className="feed-item__pills">
                        {item.opp.dueOn ? <span className="feed-pill feed-pill--due">{F.due(dueShort(item.opp.dueOn))}</span> : null}
                        <span className="feed-pill feed-pill--match">
                          <span className="u-visually-hidden">{O.relevance}: </span>
                          {O.match(item.opp.relevance)}
                        </span>
                      </span>
                    </div>
                    <h3 className="feed-item__title">{item.opp.name}</h3>
                    <p className="eric-section__text">{item.opp.description}</p>
                    <p className="feed-item__why">
                      <b>{item.opp.value}.</b> {item.opp.why}
                    </p>
                    <dl className="opportunity__facts" id={`facts-${item.opp.id}`} hidden={!open[item.opp.id]}>
                      {(
                        [
                          [O.date, item.opp.date],
                          [O.where, item.opp.where],
                          [O.deadline, item.opp.deadline],
                          [O.source, item.opp.source],
                          [O.contact, [item.opp.contact.person, item.opp.contact.route].filter(Boolean).join(" · ")],
                        ] as [string, string | undefined][]
                      )
                        .filter((f): f is [string, string] => Boolean(f[1]))
                        .map(([label, text]) => (
                          <div key={label} className={label === O.contact || label === O.deadline ? "opportunity__wide" : undefined}>
                            <dt>{label}</dt>
                            <dd>{text}</dd>
                          </div>
                        ))}
                    </dl>
                    <div className="feed-item__actions feed-item__actions--split">
                      <span className="feed-item__actions">
                        <Button
                          size="sm"
                          aria-label={F.pitchName(F.pitch[item.opp.pitch], item.opp.name)}
                          onClick={() => onPitch(item.opp.pitch)}
                        >
                          {F.pitch[item.opp.pitch]}
                        </Button>
                        <SaveButton saved={saved.includes(item.opp.id)} title={item.opp.name} onToggle={() => toggleSave(item.opp.id)} />
                      </span>
                      <button
                        type="button"
                        className="link link--standalone"
                        aria-expanded={Boolean(open[item.opp.id])}
                        aria-controls={`facts-${item.opp.id}`}
                        onClick={() => setOpen((all) => ({ ...all, [item.opp.id]: !all[item.opp.id] }))}
                      >
                        {open[item.opp.id] ? F.fewer : F.details}
                        <span className="u-visually-hidden">: {item.opp.name}</span>
                      </button>
                    </div>
                  </div>
                </li>
              )
            )}
          </ul>
          <p className="eric-section__text insights-feed__honest">{O.honest}</p>
        </div>

        <aside className="insights-feed__aside" aria-label={`${F.deadlines}, ${F.sources}, ${F.savedHeading}`}>
          <section className="eric-section card" aria-labelledby="feed-deadlines">
            <h3 className="eric-section__heading" id="feed-deadlines">
              {F.deadlines}
            </h3>
            <ul className="feed-deadlines">
              {upcoming.map((o) => {
                const [month, day] = monthDay(o.dueOn as string);
                return (
                  <li key={o.id} className="feed-deadlines__item">
                    <span className="feed-deadlines__date" aria-hidden="true">
                      <span>{month}</span>
                      <b>{day}</b>
                    </span>
                    <span>
                      <b className="feed-deadlines__name">{o.name}</b>
                      <span className="eric-section__text">{o.deadline}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="eric-section card" aria-labelledby="feed-sources">
            <h3 className="eric-section__heading" id="feed-sources">
              {F.sources}
            </h3>
            <ul className="eric-section__chips">
              {sources.map((id) => (
                <li key={id} className="eric-section__chip">
                  {publisherName(id)}
                </li>
              ))}
            </ul>
          </section>

          <section className="eric-section card" aria-labelledby="feed-saved">
            <h3 className="eric-section__heading" id="feed-saved">
              {F.savedHeading}
            </h3>
            {saved.length ? (
              <ul className="eric-section__list">
                {saved.map((id) => (
                  <li key={id}>{titleOf(id)}</li>
                ))}
              </ul>
            ) : (
              <p className="eric-section__text">{F.savedEmpty}</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
