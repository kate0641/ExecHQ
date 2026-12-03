"use client";

import { Sheet } from "@/components/layout/Sheet";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { nextRole, useNorthStar, useRoleToday } from "@/flows/execengine/north-star";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import {
  ALERT_COPY,
  ALERT_ORDER,
  CHECK_IN_COPY,
  ERIC_TABS,
  INSIGHTS_COPY,
  OPPORTUNITIES,
  PRESENCE_PROFILE,
  STORY_COPY as S,
  VISIT_ALERTS,
  WELCOME_COPY as C,
  type EricTabId,
  type Opportunity,
  type PitchTarget,
} from "@/mock/eric";
import { useOpenWin } from "./open-win";

export const WELCOME_HEADING = "eric-welcome-heading";

/** The parts the welcome explains: every tab but Profile, in the rail's order. */
const PARTS = ERIC_TABS.filter((tab): tab is (typeof ERIC_TABS)[number] & { id: Exclude<EricTabId, "profile"> } => tab.id !== "profile");

/** Where the story's one thing sends her. */
export interface StoryActions {
  onPitch: (target: PitchTarget) => void;
  /** Presence's form, with the win's signal raised by one. */
  onAddWin: (winId: string) => void;
  onCheckIn: () => void;
  onNews: () => void;
  /** Down to the feed under the box. */
  onBrowse: () => void;
  /** What she did or put off on this visit, by id, kept by the page so it lasts across its tabs. */
  passed: string[];
  onPassed: (update: (all: string[]) => string[]) => void;
}

/**
 * The box at the top of Insights & Opportunities, on every visit (Kate 3 Dec). On her first, what
 * ExecEngine is, in Eric's words (2 Dec), and a card for each part saying what it is and what she
 * does there; Close hides it until her next visit. After that, a short story with the one thing to
 * do today, which she can't close.
 */
export function Welcome({
  visit,
  onOpen,
  onClose,
  actions,
}: {
  visit: number;
  onOpen: (part: EricTabId) => void;
  onClose: () => void;
  actions: StoryActions;
}) {
  if (visit > 1) return <TodayStory visit={visit} {...actions} />;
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

/**
 * Every visit after her first (option A, Kate 3 Dec): hello by name, where she is heading from her
 * role today, the last thing she did, then the one thing to do today and what it gets her. Most
 * urgent first: a deadline coming up, a win to add to her signals, her weekly check-in, news from
 * ExecEngine, then the opportunities that fit her best. Not now, or doing it, brings the next.
 */
function TodayStory({ visit, onPitch, onAddWin, onCheckIn, onNews, onBrowse, passed, onPassed }: { visit: number } & StoryActions) {
  const loop = useLoop();
  const saved = useNorthStar();
  const today = useRoleToday();
  const aim = saved ? (saved.aspiredRole ?? nextRole(today) ?? "") : PRESENCE_PROFILE.aspiredRole.role;
  const openWin = useOpenWin();

  const open = VISIT_ALERTS[(visit - 2) % VISIT_ALERTS.length];
  const things: NextThing[] = [];
  for (const kind of ALERT_ORDER) {
    if (!open.includes(kind)) continue;
    if (kind === "deadline") {
      const due = OPPORTUNITIES.find((o) => o.id === ALERT_COPY.deadline.opportunity)!;
      things.push({ id: due.id, what: S.pitch[due.pitch](storyName(due)), why: storyWhy(due.value), due: due.deadline ? S.due(due.deadline) : undefined, action: INSIGHTS_COPY.feed.pitch[due.pitch], onDo: () => onPitch(due.pitch) });
    } else if (kind === "win" && openWin.win) {
      const win = openWin.win;
      const when = whenPhrase(win.on, loop.today);
      things.push({
        id: win.id,
        what: S.win.what(win.name, openWin.signal),
        why: win.kind === "post" ? S.win.whyPost(when) : S.win.whyPitch(when),
        action: "Add it",
        onDo: () => onAddWin(win.id),
        onNotNow: openWin.setAside,
      });
    } else if (kind === "checkin") {
      things.push({ id: "checkin", what: S.checkin.what, why: S.checkin.why, action: ALERT_COPY.checkin.action, onDo: onCheckIn });
    } else if (kind === "news") {
      things.push({ id: "news", what: S.news.what, why: S.news.why, action: ALERT_COPY.news.action, onDo: onNews });
    }
  }
  // Then the opportunities that fit her best, so there is always something to do.
  for (const o of [...OPPORTUNITIES].sort((a, b) => b.relevance - a.relevance)) {
    if (o.id === S.lastOpportunity || things.some((t) => t.id === o.id)) continue;
    things.push({ id: o.id, what: S.pitch[o.pitch](storyName(o)), why: storyWhy(o.value), action: INSIGHTS_COPY.feed.pitch[o.pitch], onDo: () => onPitch(o.pitch) });
  }
  const thing = things.find((t) => !passed.includes(t.id)) ?? things[0];
  // Past the last one, the first comes round again.
  const pass = (id: string) =>
    onPassed((all) => (things.every((t) => t.id === id || all.includes(t.id)) ? [] : [...all, id]));

  return (
    <section className="eric-welcome eric-story" aria-labelledby={WELCOME_HEADING}>
      <h2 className="eric-welcome__heading" id={WELCOME_HEADING}>
        {S.heading(loop.account.name ?? "")}
      </h2>
      <p className="eric-story__tell" aria-live="polite">
        {today && aim ? `${S.from(today, aim)} ` : null}
        {S.last} {S.today} <strong className="eric-story__what">{thing.what}</strong>. {thing.why}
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
          }}
        >
          {S.notNow}
          <span className="u-visually-hidden">{S.notNowName(thing.what).slice(S.notNow.length)}</span>
        </button>
        {thing.due ? <span className="eric-story__due">{thing.due}</span> : null}
      </div>
      <p className="eric-story__more">
        {S.more}{" "}
        <button type="button" className="eric-story__browse" onClick={onBrowse}>
          {S.browse}
          <Icon name="arrow-down" size={16} />
        </button>
      </p>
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
