/**
 * The Admin Dashboard MVP's figures and words: the cohort as the ExecEngine MVP records it.
 *
 * The archived admin pages read `mock/enterprise.ts`, which stays as it was. These pages take
 * its cohorts, dates and rules (the minimum of 10, the weekly trend, the code) and count what
 * the MVP has in place of plans, planned actions, the Daily Briefing and the Playbook:
 *
 * - Set up: she set her Positioning Statement, the end of onboarding.
 * - Checked in weekly: she finished the weekly check-in.
 * - Pitches submitted: of the pitches started (saved to Upcoming or drafted in the Workshop),
 *   how many were marked submitted, deadline or not.
 * - Drafts written in the Workshop, and how many were sent or published (Awaiting Feedback or
 *   Logged).
 * - The Signal Picture's six signals: whose number went up.
 * - How their career feels: the check-in's "How are you feeling about your career right now?"
 *
 * The sample figures are worked out from the enterprise cohorts' own, so every cohort the
 * reviewer can pick, any dates and a late update all hold together without a second set of data.
 */
import { shortCapsDate } from "@/components/dates";
import { MAYA, MVP_ORG_NEVER } from "@/mock/account";
import {
  ENTERPRISE_COPY,
  MIN_COHORT_SIZE,
  RANGE_PRESETS,
  TREND_COPY,
  countsIn,
  isAboveMinimum,
  isSinceLaunch,
  periodWords,
  programDay,
  signalsIn,
  trendFor,
  updateMondays,
  weekBefore,
  weeksIn,
  type Cohort,
  type DateRange,
  type Direction,
  type FigureState,
  type Period,
} from "@/mock/enterprise";

const count = new Intl.NumberFormat("en-GB");
const n = (value: number) => count.format(value);

function fraction(part: number, whole: number): number {
  return whole === 0 ? 0 : Math.min(1, Math.max(0, part / whole));
}

function share(part: number, whole: number): string {
  return whole === 0 ? "0%" : `${Math.round((part / whole) * 100)}%`;
}

function inWindow(window: Period): string {
  return periodWords(window).inSentence;
}

function addDays(iso: string, days: number): string {
  const date = new Date(`${iso}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/* -----------------------------------------------------------------------------
   THE WEEKLY UPDATE
   -------------------------------------------------------------------------- */

/** What the dashboard opens on: the last week the update covers. */
export const MVP_DEFAULT_RANGE: DateRange = { from: "", to: "", preset: "latest-week" };

/** Each view's cohort a week earlier, set when the view is made. */
const BEFORE = new WeakMap<Cohort, Cohort>();

/** The cohort with its figures through the Sunday before an update. */
function throughSunday(cohort: Cohort, updatedOn: string): Cohort {
  const asOf = addDays(updatedOn, -1);
  const first = Date.parse(`${cohort.startsOn}T00:00:00Z`);
  const weeks = Math.max(0, Math.floor((Date.parse(`${asOf}T00:00:00Z`) - first) / (7 * 86_400_000)) + 1);
  return { ...cohort, asOf, weeklyActive: cohort.weeklyActive.slice(0, Math.max(1, weeks)), lateSince: undefined, onTime: undefined, lastWeek: undefined };
}

export interface WeeklyView {
  /** The cohort as the update shows it: `asOf` is the Sunday it covers to. */
  cohort: Cohort;
  /** The Monday of the update shown. */
  updatedOn?: string;
  /** This Monday's update hasn't arrived: the day it was due. */
  lateFor?: string;
}

/**
 * The cohort as the weekly update shows it. Figures update every Monday and
 * cover the weeks to the Sunday before, so the page shows the latest Monday's
 * update, or the one before while this week's is late. A cohort set up on this
 * visit has no update yet.
 */
export function weeklyView(cohort: Cohort): WeeklyView {
  if (cohort.fresh) return { cohort };
  const live = cohort.onTime ?? cohort;
  const mondays = updateMondays(live);
  const late = Boolean(cohort.lateSince);
  const shownAt = mondays.length - (late ? 2 : 1);
  if (shownAt < 0) return { cohort };
  const updatedOn = mondays[shownAt];
  const view = throughSunday(live, updatedOn);
  // A week earlier, for the arrows: none while this week's update is late.
  const earlier = !late ? weekBefore(live) : undefined;
  if (earlier) BEFORE.set(view, throughSunday(earlier, mondays[shownAt - 1]));
  return { cohort: view, updatedOn, lateFor: late ? mondays[mondays.length - 1] : undefined };
}

export const WEEKLY_COPY = {
  trendBrief: "People who did at least one thing in each week, Monday to Sunday, since the program started, to the last week the update covers.",
  updated: (on: string) => `Updated ${shortCapsDate(on)}`,
  lateLead: "This week’s update is late.",
  lateRest: (on: string) =>
    `The figures here are from the update of ${shortCapsDate(on)}. ExecEngine is looking into it, and changes since a week ago return with the next update.`,
} as const;

/** Whether the dates can be set against a week earlier: they end with the latest week, there
 *  was a week before, and both are above the minimum. */
export function mvpComparesWeeks(cohort: Cohort, window: Period): boolean {
  const before = BEFORE.get(cohort);
  if (!before || (typeof window !== "string" && window.to !== cohort.asOf)) return false;
  return isAboveMinimum(cohort, window) && isAboveMinimum(before, weekEarlier(window));
}

/* -----------------------------------------------------------------------------
   COUNTS
   -------------------------------------------------------------------------- */

/** What the cohort did in the dates chosen. */
export interface MvpCounts {
  /** Signed in and did at least one thing. */
  active: number;
  /** Active and finished the weekly check-in in every week of the dates. */
  checkedIn: number;
  /** Pitches started (saved to Upcoming or drafted), and how many were marked submitted. */
  pitchesSaved: number;
  pitchesSent: number;
  /** Drafts written in the Workshop, and how many were sent or published. */
  drafts: number;
  draftsOut: number;
}

/** The counts for any dates, from the enterprise cohort's own: a sample, in proportion. */
export function mvpCountsIn(cohort: Cohort, window: Period): MvpCounts {
  const c = countsIn(cohort, window);
  const pitchesSaved = Math.round(c.actionsAccepted * 0.5);
  return {
    active: c.active,
    checkedIn: c.briefingWeekly,
    pitchesSaved,
    pitchesSent: Math.min(pitchesSaved, Math.round(c.actionsCompleted * 0.5)),
    drafts: c.artifacts,
    draftsOut: c.artifactsUsed,
  };
}

/** Pitches submitted, and the rest not submitted yet. */
export function sentSplit(cohort: Cohort, window: Period): { sent: number; waiting: number } {
  const c = mvpCountsIn(cohort, window);
  return { sent: c.pitchesSent, waiting: c.pitchesSaved - c.pitchesSent };
}

/* -----------------------------------------------------------------------------
   FIGURES
   -------------------------------------------------------------------------- */

export const MVP_QUESTION_IDS = ["joined", "using", "following"] as const;
export type MvpQuestionId = (typeof MVP_QUESTION_IDS)[number];

export const MVP_POINT_IDS = ["joined", "positioning", "active", "checked-in", "sent", "drafts", "out"] as const;
export type MvpPointId = (typeof MVP_POINT_IDS)[number];

export interface MvpPoint {
  label: string;
  question: MvpQuestionId;
  /** One sentence a talent lead can repeat to their own leadership. */
  definition: string;
  /** The definition cut to one short sentence, shown under the figure. */
  brief: string;
  /** Counted since launch whatever dates are chosen. */
  sinceLaunch?: boolean;
  /** Shown while the cohort is below the minimum: it is about the invite. */
  alwaysShown?: boolean;
}

export const MVP_POINTS: Record<MvpPointId, MvpPoint> = {
  joined: {
    label: "Joined",
    question: "joined",
    definition: "How many people made an account with your cohort’s code, against the size you expected.",
    brief: "Accounts made with your cohort’s code, against the size you expected, since the program launched.",
    sinceLaunch: true,
    alwaysShown: true,
  },
  positioning: {
    label: "Set up",
    question: "joined",
    definition: "Of the people who joined, how many set their Positioning Statement, which ends setting up.",
    brief: "Counts once they set their Positioning Statement, since the program launched.",
    sinceLaunch: true,
  },
  active: {
    label: "Active",
    question: "using",
    definition: "Of the people set up, how many signed in and did at least one thing in the dates chosen.",
    brief: "Active means they signed in and did at least one thing in the dates chosen.",
  },
  "checked-in": {
    label: "Checked in weekly",
    question: "using",
    definition: "Of the active participants, how many finished their weekly check-in in every week of the dates chosen.",
    brief: "Finished their weekly check-in in every week of the dates chosen.",
  },
  sent: {
    label: "Pitches submitted",
    question: "following",
    definition:
      "Of the pitches participants started in the dates chosen, saved to Upcoming or drafted in the Workshop, how many they have submitted, deadline or not. A pitch started recently may not be due yet, so this rises as deadlines come.",
    brief: "Of the pitches started, how many were submitted, deadline or not. Recent ones may not be due yet.",
  },
  drafts: {
    label: "Drafts written",
    question: "following",
    definition: "How many pitches and posts the cohort wrote in the Workshop in the dates chosen.",
    brief: "Counts what they write in the Workshop, in the dates chosen.",
  },
  out: {
    label: "Sent or published",
    question: "following",
    definition: "Of the drafts written, how many participants sent or published: waiting on a reply, or logged in their Library.",
    brief: "Drafts sent or published, waiting on a reply or logged in their Library.",
  },
};

/** Which figures each card holds, the one it leads with first. */
export const MVP_QUESTION_POINTS: Record<MvpQuestionId, MvpPointId[]> = {
  joined: ["joined", "positioning"],
  using: ["active", "checked-in"],
  following: ["sent", "drafts", "out"],
};

/** One figure, ready to draw: the shape `CohortFigure` takes. */
export interface MvpFigure {
  id: MvpPointId;
  label: string;
  state: FigureState;
  value?: string;
  detail?: string;
  fraction?: number;
  note?: string;
}

/** A figure for one cohort and dates: shown, or hidden below the minimum. */
export function mvpFigureFor(cohort: Cohort, id: MvpPointId, window: Period): MvpFigure {
  const point = MVP_POINTS[id];
  const label = point.label;
  if (!point.alwaysShown && !isAboveMinimum(cohort, window)) {
    return { id, label, state: "suppressed", note: ENTERPRISE_COPY.suppressed };
  }
  const c = mvpCountsIn(cohort, window);
  const values: Record<MvpPointId, { value: string; detail: string; fraction?: number }> = {
    joined: {
      value: n(cohort.joined),
      detail: `of ${n(cohort.expectedSize)} expected`,
      fraction: fraction(cohort.joined, cohort.expectedSize),
    },
    positioning: {
      value: share(cohort.activated, cohort.joined),
      detail: `${n(cohort.activated)} of the ${n(cohort.joined)} who joined`,
      fraction: fraction(cohort.activated, cohort.joined),
    },
    active: {
      value: share(c.active, cohort.activated),
      detail: `${n(c.active)} of the ${n(cohort.activated)} who set up`,
      fraction: fraction(c.active, cohort.activated),
    },
    "checked-in": {
      value: share(c.checkedIn, c.active),
      detail: `${n(c.checkedIn)} of ${n(c.active)} active`,
      fraction: fraction(c.checkedIn, c.active),
    },
    sent: {
      value: share(c.pitchesSent, c.pitchesSaved),
      detail: `${n(c.pitchesSent)} of ${n(c.pitchesSaved)} pitches started`,
      fraction: fraction(c.pitchesSent, c.pitchesSaved),
    },
    drafts: {
      value: n(c.drafts),
      detail: `Pitches and posts, ${inWindow(window)}`,
    },
    out: {
      value: share(c.draftsOut, c.drafts),
      detail: `${n(c.draftsOut)} of the ${n(c.drafts)} drafts written`,
      fraction: fraction(c.draftsOut, c.drafts),
    },
  };
  return { id, label, state: "shown", ...values[id] };
}

/* -----------------------------------------------------------------------------
   SINCE A WEEK AGO
   -------------------------------------------------------------------------- */

/** The figures that count people. Counts of pitches or drafts never get a direction: one
 *  busy person could move them. */
const PEOPLE_BEHIND: Partial<Record<MvpPointId, (cohort: Cohort, window: Period) => number>> = {
  joined: (cohort) => cohort.joined,
  positioning: (cohort) => cohort.activated,
  active: (cohort, window) => mvpCountsIn(cohort, window).active,
  "checked-in": (cohort, window) => mvpCountsIn(cohort, window).checkedIn,
};

function weekEarlier(window: Period): Period {
  return typeof window === "string" ? window : { from: addDays(window.from, -7), to: addDays(window.to, -7) };
}

/** Which way a figure that counts people moved since a week ago, when at least the minimum
 *  are behind the change. */
export function mvpDirectionFor(cohort: Cohort, id: MvpPointId, window: Period): Direction | undefined {
  const people = PEOPLE_BEHIND[id];
  const before = BEFORE.get(cohort);
  if (!people || !before || !mvpComparesWeeks(cohort, window)) return undefined;
  const now = people(cohort, window);
  const then = people(before, weekEarlier(window));
  if (Math.abs(now - then) < MIN_COHORT_SIZE) return undefined;
  return now > then ? "up" : "down";
}

export const MVP_DIRECTION_COPY: Partial<Record<MvpPointId, Record<Direction, string>>> = {
  joined: { up: "More joined than a week ago", down: "Fewer in the cohort than a week ago" },
  positioning: { up: "More set up than a week ago", down: "Fewer set up than a week ago" },
  active: { up: "More active than a week ago", down: "Fewer active than a week ago" },
  "checked-in": { up: "More checking in than a week ago", down: "Fewer checking in than a week ago" },
};

const CLAUSE: Record<Direction, string> = { up: "more than the week before", down: "fewer than the week before" };

/* -----------------------------------------------------------------------------
   SIGNAL PICTURE
   -------------------------------------------------------------------------- */

/** The Signal Picture's six signals, in the order participants see them. */
export const MVP_SIGNAL_IDS = ["followers", "podcasts", "speaking", "articles", "events", "press"] as const;
export type MvpSignalId = (typeof MVP_SIGNAL_IDS)[number];

/** Active participants whose number went up, on any signal and on each. */
export function mvpSignalsIn(cohort: Cohort, window: Period): { any: number; signals: Record<MvpSignalId, number> } {
  const s = signalsIn(cohort, window);
  return {
    any: s.any,
    signals: {
      followers: s.channels.linkedin,
      podcasts: s.channels.podcasts,
      speaking: s.channels.speaking,
      articles: s.channels.writing,
      events: Math.round(s.any * 0.4),
      press: s.channels.press,
    },
  };
}

export const MVP_SEEN_COPY = {
  heading: "Showing up in the world",
  answer: (window: Period) => `Participants whose Signal Picture went up, ${inWindow(window)}.`,
  brief: "Of those active, how many added to at least one of the six signals in their Signal Picture.",
  ring: "added to their Signal Picture",
  signals: {
    followers: "LinkedIn followers",
    podcasts: "Podcast interviews",
    speaking: "Speaking opportunities",
    articles: "Articles",
    events: "Events attended",
    press: "Press mentions",
  } satisfies Record<MvpSignalId, string>,
  fewer: `Fewer than ${MIN_COHORT_SIZE}`,
  fewerLabel: "held back so it can’t point to one person",
  hiddenAll: `Hidden until ${MIN_COHORT_SIZE} or more participants are active. This protects individual privacy.`,
  note: "From the Signal Picture each participant keeps: numbers they add themselves and wins they log. Someone up on two signals counts in both.",
  listLabel: "By signal",
} as const;

/** "Speaking opportunities, podcast interviews and press mentions": held-back signals,
 *  named together. */
function listSignals(labels: string[]): string {
  const lower = labels.map((label, i) => (i === 0 ? label : label.charAt(0).toLowerCase() + label.slice(1)));
  return lower.length < 2 ? (lower[0] ?? "") : `${lower.slice(0, -1).join(", ")} and ${lower[lower.length - 1]}`;
}

export interface MvpSeenView {
  any: { value: string; detail: string; fraction: number };
  shown: { label: string; value: string; of: string }[];
  /** The held-back signals, named together, or nothing. */
  hidden?: string;
}

/** The Signal Picture card, or undefined while the cohort is below the minimum. Each signal
 *  needs the minimum behind it too: a podcast is public and could be searched for. */
export function mvpSeenFor(cohort: Cohort, window: Period): MvpSeenView | undefined {
  if (!isAboveMinimum(cohort, window)) return undefined;
  const s = mvpSignalsIn(cohort, window);
  const active = mvpCountsIn(cohort, window).active;
  const ordered = [...MVP_SIGNAL_IDS].sort((a, b) => s.signals[b] - s.signals[a]);
  const held = MVP_SIGNAL_IDS.filter((id) => s.signals[id] < MIN_COHORT_SIZE).map((id) => MVP_SEEN_COPY.signals[id]);
  return {
    any: { value: share(s.any, active), detail: `${n(s.any)} of ${n(active)} active`, fraction: fraction(s.any, active) },
    shown: ordered
      .filter((id) => s.signals[id] >= MIN_COHORT_SIZE)
      .map((id) => ({ label: MVP_SEEN_COPY.signals[id], value: n(s.signals[id]), of: `of ${n(active)}` })),
    hidden: held.length ? listSignals(held) : undefined,
  };
}

/* -----------------------------------------------------------------------------
   HOW THEIR CAREER FEELS
   -------------------------------------------------------------------------- */

export interface CareerView {
  state: "shown" | "hidden";
  answered: number;
  /** How many gave each answer, Bad to Good, at the start and now: the same people. */
  start?: number[];
  now?: number[];
  /** How many answer better now than when they started. */
  better?: number;
}

/** The weekly check-in's career question for a cohort: hidden until the minimum have answered
 *  twice, and not tied to the dates chosen. A sample, from the enterprise cohort's pulse. */
export function careerFor(cohort: Cohort): CareerView | undefined {
  const r = cohort.readiness;
  if (!r) return undefined;
  const answered = r.start.reduce((sum, value) => sum + value, 0);
  if (answered < MIN_COHORT_SIZE) return { state: "hidden", answered };
  return { state: "shown", answered, start: r.start, now: r.now, better: r.movedUp };
}

export const CAREER_COPY = {
  heading: "How their career feels",
  /** Lowest first, as the bars run. */
  scale: ["Bad", "Indifferent", "Good"],
  start: "At the start",
  now: "Now",
  answered: (answered: number, setUp: number) => `${n(answered)} of ${n(setUp)} answered`,
  groupLabel: (answer: string, start: number, now: number) => `${answer}: ${n(start)} at the start, ${n(now)} now`,
  brief:
    "Asked in the weekly check-in: “How are you feeling about your career right now?” Good, Indifferent or Bad. The same people when they started and at their latest check-in, whichever dates you choose.",
  hidden: `Shown once ${MIN_COHORT_SIZE} or more have answered twice.`,
} as const;

/* -----------------------------------------------------------------------------
   THE OPENING, THE CARDS' SENTENCES AND THE CLOSE
   -------------------------------------------------------------------------- */

export type StoryPart = string | { strong: string };
export interface StoryFigure {
  value: number;
  of?: number;
}

/** How many days the update covers: figures run to the end of the Sunday. */
export function mvpProgramDay(cohort: Cohort): number {
  return programDay(cohort) + 1;
}

/** "Two weeks in": a sentence opens with words, not a numeral. */
function whenWords(cohort: Cohort): string {
  const weeks = Math.floor(mvpProgramDay(cohort) / 7);
  const words = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten"];
  return weeks < 1 ? "In the first week" : weeks <= 10 ? `${words[weeks - 1]} week${weeks === 1 ? "" : "s"} in` : `After ${weeks} weeks`;
}

/** The opening, in the order it happened: who came, who is using it and being seen, what
 *  they sent, and how their career feels. Undefined while the figures are hidden. */
export function mvpStoryFor(cohort: Cohort, window: Period): StoryPart[][] | undefined {
  if (!isAboveMinimum(cohort, window)) return undefined;
  const c = mvpCountsIn(cohort, window);
  const long = isSinceLaunch(cohort, window) ? RANGE_PRESETS["since-launch"].inSentence : inWindow(window);
  const moved = mvpDirectionFor(cohort, "active", window);
  const since = moved ? `, ${CLAUSE[moved]}` : "";
  const { waiting } = sentSplit(cohort, window);
  const story: StoryPart[][] = [
    [`${whenWords(cohort)}, `, { strong: `${n(cohort.joined)} of the ${n(cohort.expectedSize)} leaders` }, ` you expected have joined and ${n(cohort.activated)} have set their Positioning Statement.`],
    [{ strong: `${n(c.active)} were active` }, ` ${long}${since}, and ${n(mvpSignalsIn(cohort, window).any)} added to their Signal Picture.`],
    [
      `They’ve submitted `,
      { strong: `${n(c.pitchesSent)} of the ${n(c.pitchesSaved)} pitches` },
      ` they started ${long}.`,
      waiting > 0 ? ` The other ${n(waiting)} aren’t submitted yet.` : "",
    ],
  ];
  const career = careerFor(cohort);
  return career?.state === "shown"
    ? [...story, [{ strong: `${n(career.better!)} of the ${n(career.answered)} who answered` }, " feel better about their career than when they started."]]
    : story;
}

/** The number that leads each sentence of the opening, in the same order. */
export function mvpStoryFigures(cohort: Cohort, window: Period): StoryFigure[] | undefined {
  if (!isAboveMinimum(cohort, window)) return undefined;
  const c = mvpCountsIn(cohort, window);
  const figures: StoryFigure[] = [{ value: cohort.joined, of: cohort.expectedSize }, { value: c.active }, { value: c.pitchesSent, of: c.pitchesSaved }];
  const career = careerFor(cohort);
  return career?.state === "shown" ? [...figures, { value: career.better!, of: career.answered }] : figures;
}

/** The sentence that opens each card: what the opening doesn't say. Activity, never results. */
export function mvpAnswerFor(cohort: Cohort, question: MvpQuestionId, window: Period): string | undefined {
  const c = mvpCountsIn(cohort, window);
  const above = isAboveMinimum(cohort, window);
  switch (question) {
    case "following":
      return above ? `They wrote ${n(c.drafts)} drafts in the Workshop ${inWindow(window)} and sent or published ${n(c.draftsOut)} of them.` : undefined;
    case "using": {
      if (!above) return undefined;
      const trend = trendFor(cohort);
      const shown = trend.weeks.filter((week) => week.active !== undefined).map((week) => week.active!);
      if (!shown.length) return undefined;
      const last = trend.weeks[trend.weeks.length - 1];
      return (last.partial ? TREND_COPY.summary : TREND_COPY.summaryWhole)(shown[0], Math.max(...shown), last.active ?? shown[shown.length - 1], trend.weeks.length);
    }
    case "joined":
      return above
        ? `${n(cohort.activated)} of the ${n(cohort.joined)} who joined have set their Positioning Statement.`
        : `${n(cohort.joined)} of the ${n(cohort.expectedSize)} leaders you expected have joined so far.`;
  }
}

/** The page's last line, above the code: who hasn't joined or set up. */
export function mvpStillToJoin(cohort: Cohort, window: Period): string {
  const missing = Math.max(0, cohort.expectedSize - cohort.joined);
  const notSetUp = isAboveMinimum(cohort, window) ? cohort.joined - cohort.activated : 0;
  const joined = missing > 0 ? `${n(missing)} of the leaders you expected haven’t joined` : "Everyone you expected has joined";
  const setUp = notSetUp > 0 ? `, and ${n(notSetUp)} haven’t set their Positioning Statement` : "";
  return `${joined}${setUp}.`;
}

/** The dashboard's own words, where they differ from the archived one's. */
export const MVP_DASHBOARD_COPY = {
  questions: {
    joined: "Getting started",
    using: "Staying with it",
    following: "Putting it into practice",
  } satisfies Record<MvpQuestionId, string>,
  chain: {
    setUp: "set their Positioning Statement",
    keySetUp: (value: number) => `${n(value)} set up`,
    keyJoined: (value: number) => `${n(value)} joined, not set up`,
    setUpDef: "Counts once they set their Positioning Statement.",
  },
  sentKey: {
    sent: "sent",
    waiting: "not submitted yet",
  },
  /** Said once for the page, at its foot, with the admin's own organization named. */
  footer: (comparing: boolean, org: string) =>
    [
      `Totals for the whole cohort. ${org} never sees a participant, their Positioning Statement, drafts, pitches or Signal Picture.`,
      `Figures show once ${MIN_COHORT_SIZE} or more are active in the dates you choose, and update every Monday.`,
      comparing ? `Arrows show a change since a week ago, only when at least ${MIN_COHORT_SIZE} participants are behind it.` : null,
      "Sources: codes redeemed, and setup, sign-ins, weekly check-ins, the Workshop, Upcoming and each participant’s Signal Picture, recorded in ExecEngine. Prepared by ExecEngine.",
    ]
      .filter(Boolean)
      .join(" "),
} as const;

/* -----------------------------------------------------------------------------
   CSV EXPORT
   -------------------------------------------------------------------------- */

function csvCell(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

const CSV = {
  headers: ["Figure", "Value", "Out of", "Since a week ago", "Covers", "As of", "What it counts", "Note"],
  sinceLaunch: "since the program started",
  hidden: "Hidden",
  anyLabel: "Added to their Signal Picture (any signal)",
  anyCounts: "Of the active participants, how many added to at least one signal in their Signal Picture.",
  prefix: "Signal Picture: ",
  signal: "Of the active participants, how many added to this signal. Someone up on two signals counts in both.",
  held: `Fewer than ${MIN_COHORT_SIZE} people, held back so it can't point to one person.`,
};

/** The figures as shown, as a spreadsheet: totals only, never a row per participant. A hidden
 *  figure stays hidden here, with the reason in its note. */
export function mvpCohortCsv(cohort: Cohort, window: Period): string {
  const covers = isSinceLaunch(cohort, window) ? CSV.sinceLaunch : periodWords(window).covers;
  const rows: string[][] = [CSV.headers];
  for (const id of MVP_POINT_IDS) {
    const point = MVP_POINTS[id];
    const figure = mvpFigureFor(cohort, id, window);
    const direction = mvpDirectionFor(cohort, id, window);
    rows.push([
      figure.label,
      figure.value ?? CSV.hidden,
      figure.detail ?? "",
      direction ? (MVP_DIRECTION_COPY[id]?.[direction] ?? "") : "",
      point.sinceLaunch ? CSV.sinceLaunch : covers,
      cohort.asOf,
      point.definition,
      figure.state === "suppressed" ? (figure.note ?? "") : "",
    ]);
  }
  const seen = mvpSeenFor(cohort, window);
  const hiddenRow = (label: string, counts: string) => [label, CSV.hidden, "", "", covers, cohort.asOf, counts, ENTERPRISE_COPY.suppressed];
  if (!seen) {
    rows.push(hiddenRow(CSV.anyLabel, CSV.anyCounts));
    for (const id of MVP_SIGNAL_IDS) rows.push(hiddenRow(`${CSV.prefix}${MVP_SEEN_COPY.signals[id]}`, CSV.signal));
  } else {
    const s = mvpSignalsIn(cohort, window);
    const active = mvpCountsIn(cohort, window).active;
    rows.push([CSV.anyLabel, seen.any.value, seen.any.detail, "", covers, cohort.asOf, CSV.anyCounts, ""]);
    for (const id of MVP_SIGNAL_IDS) {
      const label = `${CSV.prefix}${MVP_SEEN_COPY.signals[id]}`;
      rows.push(
        s.signals[id] >= MIN_COHORT_SIZE
          ? [label, n(s.signals[id]), `of ${n(active)} active`, "", covers, cohort.asOf, CSV.signal, ""]
          : [label, MVP_SEEN_COPY.fewer, "", "", covers, cohort.asOf, CSV.signal, CSV.held],
      );
    }
  }
  return rows.map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
}

/* -----------------------------------------------------------------------------
   ASK ABOUT YOUR COHORT
   -------------------------------------------------------------------------- */

export type MvpAssistantKey = "sent" | "summary" | "setup" | "measured" | "change" | "note" | "who" | "other";

/** The suggested questions, by where they are asked. */
export const MVP_ASSISTANT_PROMPTS = {
  dashboard: [
    { label: "What should I tell my leadership about what they’re sending?", key: "sent" },
    { label: "Draft a two-line update for my CHRO", key: "summary" },
    { label: "What can I do to get more people set up?", key: "setup" },
  ],
  report: [
    { label: "Summarise this report for my CEO", key: "summary" },
    { label: "What should I tell my leadership about what they’re sending?", key: "sent" },
    { label: "How are pitches submitted measured?", key: "measured" },
  ],
  letter: [
    { label: "What’s behind the change in activity?", key: "change" },
    { label: "Draft a note I can send the cohort", key: "note" },
    { label: "What should I tell my leadership?", key: "sent" },
  ],
} satisfies Record<string, { label: string; key: MvpAssistantKey }[]>;

/** What a typed question is asking for. A question about a person gets the refusal. */
export function mvpAssistantKeyFor(text: string): MvpAssistantKey {
  return /\b(who|whom|which (person|people|participants?)|names?)\b/i.test(text) ? "who" : "other";
}

/** An answer, written from the cohort's figures for the dates on screen. */
export function mvpAssistantAnswer(cohort: Cohort, window: Period, key: MvpAssistantKey): string {
  const c = mvpCountsIn(cohort, window);
  const day = mvpProgramDay(cohort);
  const sponsor = ENTERPRISE_COPY.sponsor;
  const above = isAboveMinimum(cohort, window);
  const notYetSetUp = cohort.joined - cohort.activated;
  const privateLine = `${sponsor} never sees their Positioning Statement, drafts or pitches`;

  if (key === "who") {
    return `Nothing here is about any one person. That promise is why leaders use ExecEngine honestly.\n\nWhat can be said: ${n(cohort.joined)} of the ${n(cohort.expectedSize)} leaders you expected have joined.`;
  }
  if (key === "other") {
    return "This prototype answers the suggested questions. The product answers from your cohort’s totals, and never about one person.";
  }
  if (key === "measured") return MVP_POINTS.sent.definition;
  if (!above && key !== "note") {
    return `There’s more to say once ${MIN_COHORT_SIZE} or more are active, so no figure can point to one person. So far, ${n(cohort.joined)} of the ${n(cohort.expectedSize)} leaders you expected have joined.`;
  }
  switch (key) {
    case "sent":
      return `${weeksIn(day)}, participants have submitted ${n(c.pitchesSent)} of the ${n(c.pitchesSaved)} pitches they started, ${share(c.pitchesSent, c.pitchesSaved)}, and sent or published ${n(c.draftsOut)} of the ${n(c.drafts)} drafts they wrote. Some pitches aren’t due yet, so expect this to rise.\n\nA line you could use: “Leaders are getting their ideas out: ${n(c.pitchesSent)} pitches submitted so far.”`;
    case "summary": {
      const moved = mvpDirectionFor(cohort, "active", window);
      const since = moved ? `, ${CLAUSE[moved]}` : "";
      return `${cohort.name}, ${weeksIn(day).toLowerCase()}: ${n(cohort.joined)} of the ${n(cohort.expectedSize)} leaders we expected have joined, and ${n(cohort.activated)} have set up. ${n(c.active)} of those set up were active ${inWindow(window)}${since}, and they’ve submitted ${n(c.pitchesSent)} of the ${n(c.pitchesSaved)} pitches they started.\n\nTotals only: ExecEngine never shows ${sponsor} a participant, their Positioning Statement, drafts or pitches.`;
    }
    case "setup":
      return notYetSetUp === 0
        ? "Everyone who has joined has set their Positioning Statement."
        : `${n(notYetSetUp)} of the ${n(cohort.joined)} who joined haven’t set their Positioning Statement yet. ExecEngine never contacts them on your behalf, but a note from you or their manager, through your own channels, tends to help. Say that it’s private: ${privateLine}.`;
    case "change": {
      const moved = mvpDirectionFor(cohort, "active", window);
      if (!moved) return `Activity hasn’t moved by enough to mention. A change is only reported when at least ${MIN_COHORT_SIZE} people are behind a change, so it can never point to one person’s week.`;
      return `${moved === "up" ? "More" : "Fewer"} participants were active than a week ago: at least ${MIN_COHORT_SIZE} ${moved === "up" ? "more" : "fewer"}, which is as precise as a change gets. Never who, or why for any one person.`;
    }
    case "note":
      return `Here’s a note you could send through your own channels:\n\n“${weeksIn(day)}, many of you are already pitching and posting. If you haven’t set your Positioning Statement, now’s a good time, and it stays private: ${sponsor} never sees your Positioning Statement, drafts or pitches.”`;
  }
}

/* -----------------------------------------------------------------------------
   THE WEEKLY LETTER
   -------------------------------------------------------------------------- */

/** The letter's own words, where they differ from the archived letter's. */
export const MVP_LETTER_COPY = {
  /** What they sent leads. Below the minimum, only how many joined can be said. */
  headline: (sent: number, saved: number) => `Participants have submitted ${n(sent)} of the ${n(saved)} pitches they started`,
  numbers: {
    sent: "pitches submitted",
  },
  following: (drafts: number, out: number, signals: number) =>
    `They wrote ${n(drafts)} drafts in the Workshop and sent or published ${n(out)} of them, and ${n(signals)} added to their Signal Picture. Some pitches aren’t due yet, so this will rise.`,
  using: (active: number, activeShare: string, checkedIn: number) =>
    `${n(active)} were active, ${activeShare} of those set up, and ${n(checkedIn)} finished their weekly check-in every week.`,
  joining: (joined: number, expected: number, setUp?: number) =>
    setUp === undefined
      ? `${n(joined)} of the ${n(expected)} leaders you expected have joined so far.`
      : `${n(joined)} of the ${n(expected)} leaders you expected have joined, and ${n(setUp)} have set their Positioning Statement.`,
  career: (better: number, answered: number) => `${n(better)} of the ${n(answered)} who answered feel better about their career than when they started.`,
  privacy: "Totals for the whole cohort. You never see a participant, their Positioning Statement, drafts, pitches or Signal Picture.",
} as const;

/** The definitions in the letter's own order: what they sent, use, joining. */
export const MVP_LETTER_DEFINITIONS: readonly MvpPointId[] = ["sent", "drafts", "out", "active", "checked-in", "joined", "positioning"];

/* -----------------------------------------------------------------------------
   WHAT THE ADMIN CAN SEE: PROFILE AND LOGIN
   -------------------------------------------------------------------------- */

const sentence = (parts: readonly string[]) => parts.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}.`).join(" ");

/** What you can see, in the profile and behind the login's Learn more. What participants are
 *  told is quoted from their own Profile, so the two can't drift apart. */
/** The cohort's admins, on the admin profile. A cohort can have several, each seeing the same
 *  dashboard. ExecEngine adds them; there is no invite here. The second is invented. */
export const MVP_ADMINS_COPY = {
  label: "Admins",
  others: ["Priya Shah"] as readonly string[],
  value: (you: string, others: readonly string[]) => [`${you} (you)`, ...others].join(", "),
  hint: "Each admin sees the same dashboard. To add or remove one, write to support@execengine.com.",
} as const;

export const MVP_PRIVACY_COPY = {
  points: [
    "Totals for the whole cohort. Never a participant, their Positioning Statement, drafts, pitches or Signal Picture.",
    `Every figure but how many joined stays hidden until ${MIN_COHORT_SIZE} or more participants are active in the dates you choose.`,
    `A signal in the Signal Picture shows only when ${MIN_COHORT_SIZE} or more are behind it.`,
    "Figures update every Monday.",
    "Exports carry the same totals, with no row for any person.",
  ],
  told: "What participants are told, in their own Profile:",
  quote: `What it sees: ${sentence(MAYA.org?.sees ?? [])} What stays private: ${sentence(MVP_ORG_NEVER)}`,
  /** The one serif line on the login's dark panel. */
  loginQuote: "See how your leaders are showing up in the world.",
} as const;
