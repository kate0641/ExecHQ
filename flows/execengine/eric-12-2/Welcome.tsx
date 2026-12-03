"use client";

import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, useNorthStar, useRoleToday } from "@/flows/execengine/north-star";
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
  type PitchTarget,
} from "@/mock/eric";
import { useOpenWin } from "./open-win";
import type { EricBoxState } from "@/lib/eric-visit";

export const WELCOME_HEADING = "eric-welcome-heading";

/** Where the story's one thing sends her. */
export interface StoryActions {
  onPitch: (target: PitchTarget) => void;
  /** Presence's form, with the win's signal raised by one. */
  onAddWin: (winId: string) => void;
  onCheckIn: () => void;
  /** Down to the feed under the box. */
  onBrowse: () => void;
  /** What she did or put off in this state, by id, kept by the page so it lasts across its tabs. */
  passed: string[];
  onPassed: (update: (all: string[]) => string[]) => void;
}

/**
 * The box at the top of Insights & Opportunities, in six states the dock picks (Kate 3 Dec). Her
 * first visit says what ExecEngine is, in Eric's words, with a card for each part: what it is and
 * the first thing she'd do there; Close hides it until the next page load. The others tell a short
 * story by name: what has happened and the one thing to do today, and can't be closed. Caught up is
 * when there is nothing left.
 */
export function Welcome({
  state,
  onOpen,
  onClose,
  actions,
}: {
  state: EricBoxState;
  onOpen: (part: EricTabId) => void;
  onClose: () => void;
  actions: StoryActions;
}) {
  if (state !== "welcome") return <TodayStory state={state} {...actions} />;
  return (
    <section className="eric-welcome" aria-labelledby={WELCOME_HEADING}>
      <button type="button" className="eric-welcome__close" onClick={onClose}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{C.close}</span>
      </button>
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
  due?: string;
  action: string;
  onDo: () => void;
  /** Not now, beyond moving on: a win is set aside in Presence too. */
  onNotNow?: () => void;
}

function TodayStory({
  state,
  onPitch,
  onAddWin,
  onCheckIn,
  onBrowse,
  passed,
  onPassed,
}: { state: EricBoxState } & StoryActions) {
  const loop = useLoop();
  const saved = useNorthStar();
  const today = useRoleToday();
  const aim = saved ? (saved.aspiredRole ?? nextRole(today) ?? "") : PRESENCE_PROFILE.aspiredRole.role;
  const name = loop.account.name ?? "";
  const openWin = useOpenWin();

  const pitchThing = (o: Opportunity, withDue = false): NextThing => ({
    id: o.id,
    what: S.pitch[o.pitch](storyName(o)),
    why: storyWhy(o.value),
    due: withDue && o.deadline ? S.due(o.deadline) : undefined,
    action: INSIGHTS_COPY.feed.pitch[o.pitch],
    onDo: () => onPitch(o.pitch),
  });
  const best = [...OPPORTUNITIES].filter((o) => o.id !== S.lastOpportunity).sort((a, b) => b.relevance - a.relevance);
  const dueSoon = OPPORTUNITIES.find((o) => o.id === ALERT_COPY.deadline.opportunity)!;

  // What has happened, and the thing the state leads with.
  let context = today && aim ? S.from(today, aim) : "";
  let lead: NextThing | null = null;
  if (state === "deadline") {
    context = [context, S.deadline].filter(Boolean).join(" ");
    lead = pitchThing(dueSoon, true);
  } else if (state === "win" && openWin.win) {
    const win = openWin.win;
    const when = whenPhrase(win.on, loop.today);
    context = [context, win.kind === "post" ? S.win.published(when) : S.win.landed(win.name, when)].filter(Boolean).join(" ");
    lead = { id: win.id, what: S.win.what(win.name, openWin.signal), why: S.win.why, action: S.win.action, onDo: () => onAddWin(win.id), onNotNow: openWin.setAside };
  } else if (state === "checkin") {
    context = [context, S.checkinDue].filter(Boolean).join(" ");
    lead = { id: "checkin", what: S.checkin.what, why: S.checkin.why, action: ALERT_COPY.checkin.action, onDo: onCheckIn };
  } else if (state === "everyday" || state === "win") {
    context = [context, S.last].filter(Boolean).join(" ");
    lead = pitchThing(best.find((o) => o.id !== dueSoon.id)!);
  }
  // After it, the opportunities that fit her best; once she has passed them all, she is caught up.
  const things = lead ? [lead, ...best.filter((o) => o.id !== lead.id).map((o) => pitchThing(o))] : [];
  const thing = state === "caught-up" ? undefined : things.find((t) => !passed.includes(t.id));
  const pass = (id: string) => onPassed((all) => [...all, id]);

  const more = (
    <p className="eric-story__more">
      {S.more}{" "}
      <button type="button" className="eric-story__browse" onClick={onBrowse}>
        {S.browse}
        <Icon name="arrow-down" size={16} />
      </button>
    </p>
  );

  if (!thing) {
    return (
      <section className="eric-welcome eric-story" aria-labelledby={WELCOME_HEADING}>
        <h2 className="eric-welcome__heading" id={WELCOME_HEADING} tabIndex={-1}>
          {S.caughtUpHeading(name)}
        </h2>
        <p className="eric-story__tell">{S.caughtUp}</p>
        {more}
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
        <button
          type="button"
          className="eric-story__not-now"
          onClick={() => {
            thing.onNotNow?.();
            pass(thing.id);
            // Past the last thing she is caught up, and Not now is gone: focus goes to the heading.
            setTimeout(() => {
              if (!document.querySelector(".eric-story__not-now")) document.getElementById(WELCOME_HEADING)?.focus();
            });
          }}
        >
          {S.notNow}
          <span className="u-visually-hidden">{S.notNowName(thing.what).slice(S.notNow.length)}</span>
        </button>
        {thing.due ? <span className="eric-story__due">{thing.due}</span> : null}
      </div>
      {more}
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
