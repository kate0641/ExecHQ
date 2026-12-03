"use client";

import Link from "next/link";
import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { shortCapsDate } from "@/components/dates";
import { Checkbox } from "@/components/form/Checkbox";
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
export const minutes = (read: BriefingRead) => {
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

/** An opportunity she put on her deadlines, and whether she has done it. */
export type Deadline = { id: string; done: boolean };

/**
 * Insights & Opportunities as a feed, like the Briefing (Eric 2 Dec; option A, Kate 2 Dec). Today's
 * reads from her sources and the opportunities matched to her goals in one ranked list, best match
 * first, each card saying why it is there. A read has Save to Library. An opportunity shows its
 * deadline and match, opens to its details and contact, and has Pitch this, which opens Growth
 * Advisor on the right target, and Add to my deadlines (Kate 3 Dec). At the right: her deadlines,
 * soonest first, each with Done and Remove, then her sources, each of which she can stop it using.
 */
export function InsightsTab({
  headingId,
  initialKind,
  onPitch,
  welcome,
  saved,
  onToggleSave,
  deadlines,
  onDeadlines,
  dropped,
  onDropped,
}: {
  headingId: string;
  initialKind?: OpportunityKind;
  onPitch: (target: PitchTarget) => void;
  /** The welcome card, on her first visits: on top, since she lands here. */
  welcome?: ReactNode;
  /** What she saved, kept by the page so the Content Library shows it too. */
  saved: readonly string[];
  onToggleSave: (id: string) => void;
  /** Her deadlines and the sources she stopped, kept by the page so they last across tabs. */
  deadlines: readonly Deadline[];
  onDeadlines: Dispatch<SetStateAction<Deadline[]>>;
  dropped: readonly string[];
  onDropped: Dispatch<SetStateAction<string[]>>;
}) {
  const loop = useLoop();
  const chosen = useBriefing().publishers;
  const sources = (chosen?.length ? chosen : SUGGESTED_PUBLISHERS).filter((id) => !dropped.includes(id));
  const reads = TODAYS_READS.filter((r) => !dropped.includes(r.publisherId));
  const [lastDropped, setLastDropped] = useState<string | null>(null);
  const briefing = conceptHref("daily-briefing", "concept-2");
  const [kind, setKind] = useState<string>(initialKind ?? ALL);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const toggleSave = onToggleSave;

  const opps = OPPORTUNITIES.filter((o) => kind === ALL || o.kind === kind).sort((a, b) => b.relevance - a.relevance);
  // Like the Briefing: with everything shown, a read and an opportunity take turns until the reads run out.
  const items: Item[] = [];
  if (kind === ALL) {
    opps.forEach((opp, i) => {
      if (reads[i]) items.push({ read: reads[i] });
      items.push({ opp });
    });
  } else {
    opps.forEach((opp) => items.push({ opp }));
  }
  // Her deadlines, soonest first; the ones she has done after them.
  const mine = deadlines
    .map((d) => ({ ...d, opp: OPPORTUNITIES.find((o) => o.id === d.id) }))
    .filter((d): d is Deadline & { opp: Opportunity } => Boolean(d.opp))
    .sort((a, b) => time(a.opp.dueOn) - time(b.opp.dueOn));
  const onList = (id: string) => deadlines.some((d) => d.id === id);
  const toggleDeadline = (id: string) =>
    onDeadlines((all) => (all.some((d) => d.id === id) ? all.filter((d) => d.id !== id) : [...all, { id, done: false }]));
  const setDone = (id: string, done: boolean) => onDeadlines((all) => all.map((d) => (d.id === id ? { ...d, done } : d)));

  const deadlineItem = (d: Deadline & { opp: Opportunity }) => {
    const [month, day] = d.opp.dueOn ? monthDay(d.opp.dueOn) : ["", 0];
    return (
      <li key={d.id} className={d.done ? "feed-deadlines__item is-done" : "feed-deadlines__item"}>
        <span className="feed-deadlines__date" aria-hidden="true">
          {d.opp.dueOn ? (
            <>
              <span>{month}</span>
              <b>{day}</b>
            </>
          ) : (
            <Icon name={KIND_ICON[d.opp.kind]} size={20} />
          )}
        </span>
        <span className="feed-deadlines__text">
          <b className="feed-deadlines__name">{d.opp.name}</b>
          <span className="eric-section__text">{d.opp.deadline ?? d.opp.date ?? O.kindShort[d.opp.kind]}</span>
          <Checkbox label={F.done} aria-label={F.doneName(d.opp.name)} checked={d.done} onChange={(e) => setDone(d.id, e.target.checked)} className="feed-deadlines__done" />
        </span>
        <button type="button" className="feed-deadlines__remove" onClick={() => toggleDeadline(d.id)}>
          <Icon name="close" size={16} />
          <span className="u-visually-hidden">{F.remove(d.opp.name)}</span>
        </button>
      </li>
    );
  };

  return (
    <div className="eric-insights insights-feed">
      {welcome}
      <div className="studio__head">
        <h2 className="eric-panel__heading" id={headingId}>
          Insights & Opportunities
        </h2>
        <p className="eric-section__text">{F.lead(shortCapsDate(loop.today), sources.length)}</p>
      </div>

      <div className="insights-feed__controls">
        <LibraryTabs
          tabs={[
            { id: ALL, label: O.all, count: OPPORTUNITIES.length + reads.length },
            ...KINDS.map((k) => ({ id: k, label: O.kinds[k], count: OPPORTUNITIES.filter((o) => o.kind === k).length })),
          ]}
          value={kind}
          onChange={setKind}
          label={F.show}
          idBase={TABS}
        />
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
                        <Button
                          variant="secondary"
                          size="sm"
                          aria-pressed={onList(item.opp.id)}
                          aria-label={F.addDeadlineName(item.opp.name)}
                          onClick={() => toggleDeadline(item.opp.id)}
                        >
                          <Icon name={onList(item.opp.id) ? "check" : "calendar"} size={16} />
                          {onList(item.opp.id) ? F.onDeadlines : F.addDeadline}
                        </Button>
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

        <aside className="insights-feed__aside" aria-label={`${F.deadlines}, ${F.sources}`}>
          <section className="eric-section card" aria-labelledby="feed-deadlines">
            <h3 className="eric-section__heading" id="feed-deadlines">
              {F.deadlines}
            </h3>
            {mine.length ? (
              <>
                <ul className="feed-deadlines">{mine.filter((d) => !d.done).map(deadlineItem)}</ul>
                {mine.some((d) => d.done) ? (
                  <>
                    <h4 className="eric-signal__label feed-deadlines__done-heading">{F.doneHeading}</h4>
                    <ul className="feed-deadlines">{mine.filter((d) => d.done).map(deadlineItem)}</ul>
                  </>
                ) : null}
              </>
            ) : (
              <p className="eric-section__text">{F.deadlinesEmpty}</p>
            )}
          </section>

          <section className="eric-section card" aria-labelledby="feed-sources">
            <h3 className="eric-section__heading" id="feed-sources">
              {F.sources}
            </h3>
            <p className="eric-section__text">{F.sourcesAbout}</p>
            <ul className="eric-section__chips">
              {sources.map((id) => (
                <li key={id} className="eric-section__chip feed-source">
                  {publisherName(id)}
                  <button
                    type="button"
                    className="feed-source__remove"
                    onClick={() => {
                      onDropped((all) => [...all, id]);
                      setLastDropped(id);
                    }}
                  >
                    <Icon name="close" size={16} />
                    <span className="u-visually-hidden">{F.removeSource(publisherName(id))}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="feed-source__said">
              <output>{lastDropped && dropped.includes(lastDropped) ? F.sourceRemoved(publisherName(lastDropped)) : ""}</output>
              {lastDropped && dropped.includes(lastDropped) ? (
                <button
                  type="button"
                  className="link link--standalone"
                  aria-label={F.undoName(publisherName(lastDropped))}
                  onClick={() => {
                    onDropped((all) => all.filter((x) => x !== lastDropped));
                    setLastDropped(null);
                  }}
                >
                  {F.undo}
                </button>
              ) : null}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
}
