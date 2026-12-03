"use client";

import Link from "next/link";
import { useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { shortCapsDate } from "@/components/dates";
import { Checkbox } from "@/components/form/Checkbox";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { daysBetween } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { conceptHref } from "@/lib/manifest";
import { publisherName, TODAYS_READS, type BriefingRead } from "@/mock/briefing";
import { INSIGHTS_COPY as C, OPPORTUNITIES, type Opportunity, type OpportunityKind, type PitchTarget } from "@/mock/eric";

const O = C.opportunities;
const F = C.feed;
/** How many cards the feed shows at once (Kate 3 Dec). */
const AT_ONCE = 5;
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

/** A round icon button with its words in a tooltip and for screen readers: Save, and Contact and
 *  details. Pressed or open shows filled. */
function IconToggle({
  icon,
  label,
  name,
  pressed,
  expanded,
  controls,
  onClick,
}: {
  icon: IconName;
  /** What it says on hover. */
  label: string;
  /** What it says to a screen reader, naming the card. */
  name: string;
  pressed?: boolean;
  expanded?: boolean;
  controls?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="feed-card__icon"
      title={label}
      aria-label={name}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      onClick={onClick}
    >
      <Icon name={icon} size={18} />
    </button>
  );
}

/** An opportunity she put on her deadlines, and whether she has done it. */
export type Deadline = { id: string; done: boolean };

/**
 * Insights & Opportunities as a feed, like the Briefing (Eric 2 Dec; option A, Kate 2 Dec). Five
 * cards at once, no filters (Kate 3 Dec): the opportunities matched to her goals and today's reads,
 * taking turns, best match first. A note under the heading says what to do here and how it works.
 * Reads stay for the day, opportunities with a deadline until it passes, the rest for the day; new
 * ones arrive daily, and she can't dismiss one. Each card leads with what it gets her, then its
 * name (option C). A read has Read it and Save; an opportunity has one main button, Pitch this,
 * which opens Growth Advisor on the right target, then Save and its details and contact as icons,
 * and how long is left to pitch. Saving keeps the card in the feed, marked saved: a read, or an
 * opportunity with no deadline, goes to the Content Library; one with a deadline goes to Your
 * deadlines, at the right, soonest first, each with Done and Remove. ExecEngine finds the sources
 * itself, so there is no list of them.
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
  const [open, setOpen] = useState<Record<string, boolean>>({});

  // An opportunity whose deadline has passed has left the feed.
  const opps = OPPORTUNITIES.filter((o) => !o.dueOn || o.dueOn >= loop.today).sort((a, b) => b.relevance - a.relevance);
  // An opportunity and a read take turns, the best opportunity first, five in all.
  const items: Item[] = [];
  opps.forEach((opp, i) => {
    items.push({ opp });
    if (TODAYS_READS[i]) items.push({ read: TODAYS_READS[i] });
  });
  items.splice(AT_ONCE);
  // Her deadlines, soonest first; the ones she has done after them.
  const mine = deadlines
    .map((d) => ({ ...d, opp: OPPORTUNITIES.find((o) => o.id === d.id) }))
    .filter((d): d is Deadline & { opp: Opportunity } => Boolean(d.opp))
    .sort((a, b) => time(a.opp.dueOn) - time(b.opp.dueOn));
  const onList = (id: string) => deadlines.some((d) => d.id === id);
  // Saving an opportunity: one with a deadline goes to Your deadlines, one without to the Library.
  const isSaved = (o: Opportunity) => (o.deadline ? onList(o.id) : saved.includes(o.id));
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
        <p className="eric-section__text">{F.lead(shortCapsDate(loop.today))}</p>
      </div>
      <p className="insights-feed__how">{F.how}</p>

      <div className="insights-feed__grid">
        <div>
          <ul className="insights-feed__list" aria-label={F.feedLabel}>
            {items.map((item) =>
              "read" in item ? (
                <li key={item.read.id} className="feed-card feed-card--read">
                  <h3 className="feed-card__gets">{item.read.reason}</h3>
                  <p className="feed-card__what">
                    <b>{item.read.title}</b> · {publisherName(item.read.publisherId)} · {F.minutes(minutes(item.read))}
                  </p>
                  <div className="feed-card__actions">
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
                  </div>
                </li>
              ) : (
                <li key={item.opp.id} className="feed-card">
                  <h3 className="feed-card__gets">{item.opp.value}</h3>
                  <p className="feed-card__what">
                    <b>{item.opp.name}</b> · {[O.kindShort[item.opp.kind], item.opp.date, item.opp.where, F.matchWord(item.opp.relevance)].filter(Boolean).join(" · ")}
                  </p>
                  <div className="feed-card__details" id={`facts-${item.opp.id}`} hidden={!open[item.opp.id]}>
                    <p className="eric-section__text">{item.opp.description}</p>
                    <p className="feed-item__why">{item.opp.why}</p>
                    <dl className="opportunity__facts">
                      {(
                        [
                          [O.deadline, item.opp.deadline],
                          [O.source, item.opp.source],
                          [O.contact, [item.opp.contact.person, item.opp.contact.route].filter(Boolean).join(" · ")],
                        ] as [string, string | undefined][]
                      )
                        .filter((f): f is [string, string] => Boolean(f[1]))
                        .map(([label, text]) => (
                          <div key={label} className="opportunity__wide">
                            <dt>{label}</dt>
                            <dd>{text}</dd>
                          </div>
                        ))}
                    </dl>
                  </div>
                  <div className="feed-card__actions">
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
                    <IconToggle
                      icon="info"
                      expanded={Boolean(open[item.opp.id])}
                      controls={`facts-${item.opp.id}`}
                      label={open[item.opp.id] ? F.fewer : F.details}
                      name={F.detailsName(item.opp.name)}
                      onClick={() => setOpen((all) => ({ ...all, [item.opp.id]: !all[item.opp.id] }))}
                    />
                    {item.opp.dueOn ? (
                      <span className="feed-card__left">
                        <b>{F.left(daysBetween(loop.today, item.opp.dueOn))}</b>
                        {F.toPitch}
                      </span>
                    ) : null}
                  </div>
                </li>
              )
            )}
          </ul>
          <p className="eric-section__text insights-feed__honest">{O.honest}</p>
        </div>

        <aside className="insights-feed__aside" aria-label={F.deadlines}>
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

        </aside>
      </div>
    </div>
  );
}
