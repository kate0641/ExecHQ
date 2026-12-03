"use client";

import Link from "next/link";
import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { useNorthStar } from "@/flows/execengine/north-star";
import { conceptHref } from "@/lib/manifest";
import { publisherName, TODAYS_READS } from "@/mock/briefing";
import {
  ALERT_COPY,
  CHECK_IN_COPY,
  ERIC_TABS,
  INSIGHTS_COPY,
  MOVES_COPY as M,
  OPPORTUNITIES,
  SPARK_IDEAS,
  SPARKS_COPY,
  WELCOME_COPY as C,
  type EricAlertKind,
  type EricTabId,
  type PitchTarget,
} from "@/mock/eric";
import { minutes } from "./InsightsTab";
import { useSignalNumbers } from "./signal-numbers";

export const WELCOME_HEADING = "eric-welcome-heading";

/** What the box leads with on a visit after her first: its kind, what it says, what she can do. */
export interface TopAlert {
  kind: EricAlertKind;
  text: string;
  actions: { label: string; name?: string; primary?: boolean; onClick: () => void }[];
}

/** The parts the welcome links to: every tab but Profile, in the rail's order. */
const PARTS = ERIC_TABS.filter((tab) => tab.id !== "profile");

/**
 * The box at the top of Insights & Opportunities, on every visit, with what that visit brings
 * (Kate 3 Dec). On her first, what ExecEngine is, in Eric's words (2 Dec), with one row of links to
 * each part of it. After that, what is new since she was last here. Close hides it until her next
 * visit.
 */
export function Welcome({
  visit,
  alert,
  onOpen,
  onClose,
  moves,
}: {
  visit: number;
  alert: TopAlert | null;
  onOpen: (part: EricTabId) => void;
  onClose: () => void;
  /** Where today's moves send her. */
  moves: MoveActions;
}) {
  const first = visit <= 1;
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <button type="button" className="eric-welcome__close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{C.close}</span>
      </button>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {first ? C.heading : C.back.heading}
      </h2>
      {first ? (
        <>
          <p className="eric-welcome__body">{C.body}</p>
          <ul className="eric-welcome__parts" aria-label={C.partsLabel}>
            {PARTS.map((part) => (
              <li key={part.id}>
                <button type="button" className="eric-welcome__part" onClick={() => onOpen(part.id)}>
                  <Icon name={part.icon} size={18} className="eric-welcome__part-icon" />
                  {part.label}
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          {alert ? (
            <section className="eric-alert" aria-labelledby="eric-alert-label">
              <span className="eric-alert__icon" aria-hidden="true">
                <Icon name={ALERT_COPY.icon[alert.kind]} size={20} />
              </span>
              <div className="eric-alert__body">
                <h3 className="eric-alert__label" id="eric-alert-label">
                  {ALERT_COPY.label[alert.kind]}
                </h3>
                <p className="eric-alert__text">{alert.text}</p>
              </div>
              <div className="eric-alert__actions">
                {alert.actions.map((a) => (
                  <Button key={a.label} variant={a.primary ? "primary" : "secondary"} size="sm" onClick={a.onClick}>
                    {a.label}
                    {a.name ? <span className="u-visually-hidden">{a.name.slice(a.label.length)}</span> : null}
                  </Button>
                ))}
              </div>
            </section>
          ) : null}
        </>
      )}
      <TodaysMoves visit={visit} {...moves} />
    </section>
  );
}

export const CHECK_IN_HEADING = "eric-check-in-heading";

/** The weekly check-in, a modal over the page she is on. Only its frame so far. */
export function CheckIn({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet
      open={open}
      onClose={onClose}
      label={CHECK_IN_COPY.label}
      className="sheet--modal eric-check-in"
      // The alert that opened it has given way to the next one: focus goes to that one's button,
      // else the box's Close.
      returnFocusTo={() =>
        document.querySelector<HTMLElement>(".eric-alert__actions button") ?? document.querySelector<HTMLElement>(".eric-welcome__close")
      }
    >
      <button type="button" className="lite-modal__close" title={CHECK_IN_COPY.close} onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{CHECK_IN_COPY.close}</span>
      </button>
      <p className="t-eyebrow">{CHECK_IN_COPY.kicker}</p>
      <h2 className="lite-modal__title" id={CHECK_IN_HEADING} tabIndex={-1}>
        {CHECK_IN_COPY.title}
      </h2>
      <p className="eric-check-in__soon">{CHECK_IN_COPY.soon}</p>
    </Sheet>
  );
}

export interface MoveActions {
  onPitch: (target: PitchTarget) => void;
  onSpark: (id: string) => void;
  onSignals: () => void;
}

/** The read, the opportunity and the Spark for a visit: each list in turn, new each visit. The
 *  opportunity the deadline alert is about is left out, so the box never says it twice. */
function movesFor(visit: number) {
  const at = <T,>(list: readonly T[]) => list[(visit - 1) % list.length];
  const opportunities = [...OPPORTUNITIES]
    .filter((o) => o.id !== ALERT_COPY.deadline.opportunity)
    .sort((a, b) => b.relevance - a.relevance);
  return { read: at(TODAYS_READS), opportunity: at(opportunities), spark: at(SPARK_IDEAS) };
}

/**
 * Today's moves (option A, Kate 3 Dec): a read, an opportunity and a Spark side by side, each with
 * why it is for her and one thing to do, then a line on how her signals have moved since she
 * started, with a way to Presence.
 */
function TodaysMoves({ visit, onPitch, onSpark, onSignals }: { visit: number } & MoveActions) {
  const { read, opportunity, spark } = movesFor(visit);
  const pitch = INSIGHTS_COPY.feed.pitch[opportunity.pitch];
  const F = INSIGHTS_COPY.feed;

  // How her signals have moved: the one that has grown most, and one that hasn't moved.
  const signals = useSignalNumbers(useNorthStar());
  const known = signals.filter((s) => s.now !== null);
  const grown = known.filter((s) => s.grew > 0).sort((a, b) => b.grew - a.grew)[0];
  const still = known.find((s) => s.grew === 0);
  const moved = !known.length
    ? M.empty
    : grown
      ? [M.up(grown.label, grown.grew), still ? M.still(still.label) : ""].filter(Boolean).join(" ")
      : M.none;

  return (
    <section className="eric-moves" aria-labelledby="eric-moves-heading">
      <h3 className="eric-moves__heading" id="eric-moves-heading">
        {M.heading}
      </h3>
      <ul className="eric-moves__list">
        <li className="eric-move">
          <span className="eric-move__kind">
            <Icon name="book" size={18} />
            {F.readKind} · {publisherName(read.publisherId)} · {F.minutes(minutes(read))}
          </span>
          <h4 className="eric-move__title">{read.title}</h4>
          <p className="eric-move__why">{read.reason}</p>
          <Link href={conceptHref("daily-briefing", "concept-2")} className="btn btn--secondary btn--sm eric-move__go" aria-label={F.readItName(read.title)}>
            {F.readIt}
          </Link>
        </li>
        <li className="eric-move">
          <span className="eric-move__kind">
            <Icon name={opportunity.kind === "podcast" ? "mic" : opportunity.kind === "event" ? "calendar" : "document"} size={18} />
            {M.match(INSIGHTS_COPY.opportunities.kindShort[opportunity.kind], opportunity.relevance)}
          </span>
          <h4 className="eric-move__title">{opportunity.name}</h4>
          <p className="eric-move__why">{opportunity.value}</p>
          <Button variant="primary" size="sm" className="eric-move__go" onClick={() => onPitch(opportunity.pitch)}>
            {pitch}
            <span className="u-visually-hidden">{F.pitchName(pitch, opportunity.name).slice(pitch.length)}</span>
          </Button>
        </li>
        <li className="eric-move">
          <span className="eric-move__kind">
            <Icon name="spark" size={18} />
            {M.spark(spark.target)}
          </span>
          <h4 className="eric-move__title">{spark.title}</h4>
          <p className="eric-move__why">{spark.why}</p>
          <Button variant="primary" size="sm" className="eric-move__go" onClick={() => onSpark(spark.id)}>
            {SPARKS_COPY.build}
            <span className="u-visually-hidden">: {spark.title}</span>
          </Button>
        </li>
      </ul>
      <p className="eric-moves__signals">
        <span className="eric-moves__signals-icon" aria-hidden="true">
          <Icon name="trend-up" size={18} />
        </span>
        <span>{moved}</span>
        <button type="button" className="eric-moves__where" onClick={onSignals}>
          {M.where}
        </button>
      </p>
    </section>
  );
}
