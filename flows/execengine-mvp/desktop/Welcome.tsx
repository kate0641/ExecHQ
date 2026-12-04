"use client";

import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, useNorthStar, useRoleToday } from "@/flows/execengine-mvp/north-star";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import {
  ALERT_COPY,
  CHECK_IN_COPY,
  ERIC_TABS,
  INSIGHTS_COPY,
  OPPORTUNITIES,
  PRESENCE_PROFILE,
  STORY_COPY as S,
  WELCOME_COPY as C,
  type EricTabId,
  type Opportunity,
} from "@/mock/eric";
import { useOpenWin } from "./open-win";
import type { EricBoxState } from "@/lib/eric-visit";

export const WELCOME_HEADING = "eric-welcome-heading";

/** Where the story's one thing sends her. */
export interface StoryActions {
  /** Draft for an opportunity: the Pitch Builder opens filled in from it. */
  onPitch: (o: Opportunity) => void;
  /** Presence's form, with the win's signal raised by one. */
  onAddWin: (winId: string) => void;
  onCheckIn: () => void;
  /** What she did in this state, by id, kept by the page so it lasts across its tabs. */
  passed: string[];
  onPassed: (update: (all: string[]) => string[]) => void;
}

/**
 * The box at the top of Insights & Opportunities, in six states the dock picks (Kate 3 Dec). Her
 * first visit says what ExecEngine is, in Eric's words, with a card for each part: what it is and
 * the first thing she'd do there. The others tell a short story by name: what has happened and the
 * one thing to do today, with its button at the bottom right. None of them can be closed or put
 * off (Kate 3 Dec). Caught up is when there is nothing left.
 */
export function Welcome({
  state,
  onOpen,
  actions,
}: {
  state: EricBoxState;
  onOpen: (part: EricTabId) => void;
  actions: StoryActions;
}) {
  if (state !== "welcome") return <TodayStory state={state} {...actions} />;
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {C.heading}
      </h2>
      <p className="eric-welcome__body">{C.body}</p>
      <ul className="eric-welcome__parts" aria-label={C.partsLabel}>
        {PARTS.map((part) => (
          <li key={part.id}>
            <button type="button" className="eric-welcome__part" onClick={() => onOpen(part.id)}>
              <span className="eric-welcome__part-icon" aria-hidden="true">
                <Icon name={part.icon} size={20} />
              </span>
              <span className="eric-welcome__part-name">{part.label}</span>
              <span className="eric-welcome__part-text">{C.parts[part.id].text}</span>
              <span className="eric-welcome__part-go">
                {C.parts[part.id].go}
                <Icon name="arrow-right" size={16} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The parts the first visit explains: every tab but Profile, in the rail's order. */
const PARTS = ERIC_TABS.filter((tab): tab is (typeof ERIC_TABS)[number] & { id: Exclude<EricTabId, "profile"> } => tab.id !== "profile");

/** One thing she could do today: the words that finish "Today, …", why, and the button. */
interface NextThing {
  id: string;
  what: string;
  why: string;
  action: string;
  onDo: () => void;
}

function TodayStory({
  state,
  onPitch,
  onAddWin,
  onCheckIn,
  passed,
  onPassed,
}: { state: EricBoxState } & StoryActions) {
  const loop = useLoop();
  const saved = useNorthStar();
  const today = useRoleToday();
  const aim = saved ? (saved.aspiredRole ?? nextRole(today) ?? "") : PRESENCE_PROFILE.aspiredRole.role;
  const name = loop.account.name ?? "";
  const openWin = useOpenWin();

  const pitchThing = (o: Opportunity): NextThing => ({
    id: o.id,
    what: S.pitch[o.pitch](storyName(o)),
    why: storyWhy(o.value),
    action: INSIGHTS_COPY.feed.pitch[o.pitch],
    onDo: () => onPitch(o),
  });
  const best = [...OPPORTUNITIES].filter((o) => o.id !== S.lastOpportunity).sort((a, b) => b.relevance - a.relevance);
  const dueSoon = OPPORTUNITIES.find((o) => o.id === ALERT_COPY.deadline.opportunity)!;

  // What has happened opens the story, so each state starts with its own news (Kate 3 Dec), then
  // the thing it leads with. Her aim comes in only where it says why the thing matters.
  let context = "";
  let lead: NextThing | null = null;
  if (state === "deadline" && dueSoon.dueOn) {
    context = S.deadline(storyName(dueSoon), longDay(dueSoon.dueOn));
    lead = { ...pitchThing(dueSoon), what: S.pitchIt[dueSoon.pitch] };
  } else if (state === "win" && openWin.win) {
    const win = openWin.win;
    const when = whenPhrase(win.on, loop.today);
    context = win.kind === "post" ? S.win.published(when) : S.win.landed(win.name, when);
    lead = { id: win.id, what: S.win.what(win.name, openWin.signal), why: S.win.why, action: S.win.action, onDo: () => onAddWin(win.id) };
  } else if (state === "checkin") {
    context = S.checkinDue;
    lead = { id: "checkin", what: S.checkin.what, why: S.checkin.why, action: ALERT_COPY.checkin.action, onDo: onCheckIn };
  } else if (state === "everyday" || state === "win") {
    context = S.last;
    const o = best.find((b) => b.id !== dueSoon.id)!;
    lead = { ...pitchThing(o), why: aim ? S.toward(storyWhy(o.value), aim) : storyWhy(o.value) };
  }
  // After it, the opportunities that fit her best; once she has done them all, she is caught up.
  const things = lead ? [lead, ...best.filter((o) => o.id !== lead.id).map((o) => pitchThing(o))] : [];
  const thing = state === "caught-up" ? undefined : things.find((t) => !passed.includes(t.id));
  const pass = (id: string) => onPassed((all) => [...all, id]);

  if (!thing) {
    return (
      <section className="eric-welcome eric-story" aria-labelledby={WELCOME_HEADING}>
        <h2 className="eric-welcome__heading" id={WELCOME_HEADING} tabIndex={-1}>
          {S.caughtUpHeading(name)}
        </h2>
        <p className="eric-story__tell">{S.caughtUp}</p>
      </section>
    );
  }

  return (
    <section className="eric-welcome eric-story" aria-labelledby={WELCOME_HEADING}>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING} tabIndex={-1}>
        {S.heading(name)}
      </h2>
      <p className="eric-story__tell" aria-live="polite">
        {context ? `${context} ` : null}
        {state === "win" && lead?.id === thing.id ? S.next : S.today} <strong className="eric-story__what">{thing.what}</strong>. {thing.why}
      </p>
      {/* The one button at the bottom right (Kate 3 Dec). No Not now. */}
      <div className="eric-story__actions">
        <Button
          variant="primary"
          onClick={() => {
            pass(thing.id);
            thing.onDo();
          }}
        >
          {thing.action}
        </Button>
      </div>
    </section>
  );
}

/** An opportunity's name as it reads mid-sentence: "the AdTech Measurement Forum", a post by its
 *  first line, a column as the outlet's ("Commercial Leader Quarterly’s opinion column"). */
function storyName(o: Opportunity): string {
  if (o.kind === "event" && !/^The /.test(o.name)) return `the ${o.name}`;
  if (o.name.startsWith("“")) return o.name.replace(/^“([^.”]+)\..*”$/, "“$1”");
  return o.name.replace(/^The /, "the ").replace(/: /, "’s ");
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
/** "2027-01-15" → "Fri 15 January". */
function longDay(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${DAY_NAMES[d.getUTCDay()]} ${d.getUTCDate()} ${MONTH_NAMES[d.getUTCMonth()]}`;
}

/** What it is worth to her, as a sentence: "It’s a stage…", "It puts you…". */
function storyWhy(value: string): string {
  const lower = value.charAt(0).toLowerCase() + value.slice(1);
  if (/^Its /.test(value)) return `${value}.`;
  if (/^(Puts|Builds|Gives|Makes|Gets) /.test(value)) return `It ${lower}.`;
  return `It’s ${lower}.`;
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
      // The thing that opened it has given way to the next one: focus goes to that one's button.
      returnFocusTo={() => document.querySelector<HTMLElement>(".eric-story__actions button")}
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
