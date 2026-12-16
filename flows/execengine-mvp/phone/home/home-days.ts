import { LISTEN_WATCH, OPPORTUNITIES, PUBLISHER_SITES, READ_FIT, SAMPLE_WIN, type Opportunity } from "@/mock/desktop";
import { publisherName, TODAYS_READS } from "@/mock/briefing";
import { monthDay } from "@/components/dates";

/**
 * Home on four days: Day 1, the day after onboarding; Day 3; Day 7,
 * when the weekly check-in comes round again, with her first week in review; and Day 20. The reviewer
 * picks the day from the bar at the top of the window. Each day: a greeting, the insight of the
 * day (a passage from one of the day's reads), and Your Next Moves, four cards in a carousel.
 */
export type Day = 1 | 3 | 7 | 20;
export const DAYS: readonly Day[] = [1, 3, 7, 20];

export const HOME_COPY = {
  name: "Maya",
  toPitch: "to pitch",
  visit: "Visit site",
  visitName: (title: string) => `Visit the site for ${title} (opens in a new tab)`,
  sourceFact: "Source",
  onTap: "Here’s what’s on tap:",
  insightLabel: "Insight of the day",
  insightWhy: "Why it fits",
  /** What she does with the insight of the day, by what it is: read it, listen, or watch. */
  take: { read: "Read it", listen: "Listen", watch: "Watch" },
  takeName: { read: "Read it:", listen: "Listen to", watch: "Watch" },
  takeAll: (verb: string, title: string, length?: string) => `${verb} ${title}${length ? `, ${length}` : ""} (opens in a new tab)`,
  moreInsights: "View more insights",
  movesHeading: "Your Next Moves",
  movesLabel: "Your next moves, one card at a time",
  done: "Done",
  continueCheckIn: "Continue my check-in",
  winAdded: "Added to your Signal Picture",
  seeWin: "See it",
  doneFor: (what: string) => `${what}: done`,
  again: "Look back over it",
  dayLabel: (day: Day) => `Day ${day}`,
  upcoming: "Upcoming",
  deadlinesEmpty: "Nothing here yet. Save a pitch with a deadline, from Your Next Moves or from Insights, and it lands here, soonest first.",
  markSubmitted: "Mark submitted",
  markSubmittedName: (name: string) => `Mark your pitch to ${name} submitted`,
  remove: "Remove",
  removeName: (name: string) => `Remove ${name} from Upcoming`,
  daysLeft: (n: number) => (n <= 0 ? "Due today" : n === 1 ? "1 day left" : n < 14 ? `${n} days left` : `${Math.floor(n / 7)} weeks left`),
  /** Upcoming shows its 3 soonest; View all opens the rest in place (8 Dec, the designer). */
  upcomingShown: 3,
  upcomingAllName: (n: number) => `View all ${n} upcoming deadlines`,
  upcomingFewer: "Show fewer",
  completed: "Awaiting Feedback",
  completedEmpty: "Nothing yet. When you send a pitch, publish a post or go to an event, it shows here so you can log how it went.",
  viewAll: "View all",
  viewAllName: (n: number) => `View all ${n} awaiting feedback`,
  allHeading: "Awaiting Feedback",
  moveBack: "Not sent yet",
  moveBackName: (name: string) => `Not sent yet: move ${name} back to Upcoming`,
  logIt: "Log it",
  logItName: (title: string) => `Log what happened: ${title}`,
  logged: "Logged in your Library",
  seeLog: "See it in your Library",
  details: "More details",
  detailsName: (name: string) => `More details: ${name}`,
  closeDetails: "Close",
  topMove: "Top Move",
  postBy: "LinkedIn post by",
  // The byline's words for a screen reader, before what each card shows (8 Dec).
  podcastRuns: "Podcast:",
  eventOn: "Event:",
  publishedIn: "Published in",
  save: "Save to Upcoming",
  saved: "In Upcoming",
  saveName: (name: string) => `Save to Upcoming: ${name}`,
  saveLibrary: "Save to Library",
  savedLibrary: "In your Library",
};

/** Day 1 is the day after onboarding; the others count on from it. */
export const START = "2026-12-03";
/** The day she joined: the day before Day 1. */
export const JOINED = (() => {
  const d = new Date(`${START}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
})();

const SHORT_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2027-01-29" → "Fri, Jan 29": US order, no year. */
export const shortDay = (iso: string) => {
  const d = new Date(`${iso}T00:00:00Z`);
  return `${SHORT_DAYS[d.getUTCDay()]}, ${SHORT_MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};
/** Any day of her first weeks as a date, in the short form since it is always recent: Day 2 → "Dec 4". */
export const onDay = (n: number) => {
  const d = new Date(`${START}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n - 1);
  return monthDay(d.toISOString().slice(0, 10));
};

export function dayDate(day: Day): string {
  const d = new Date(`${START}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + day - 1);
  return d.toISOString().slice(0, 10);
}

/** Something she did that's worth logging: a pitch she sent, a post, an event she went to. */
export type DoneKind = "pitch" | "post" | "event";
export interface DoneItem {
  id: string;
  kind: DoneKind;
  title: string;
  /** What it was, and when, in a line. */
  detail: string;
  /** The day she sent, posted or went: what the Library sorts by. */
  on: number;
  /** The draft she wrote for it in the Workshop, by id, when there is one. */
  draft?: string;
  /** What she saved from Insights for it, by id, when she did: once she has gone, the two are one. */
  saved?: string;
}

/** What she has in Upcoming on each day: opportunities she saved, and whether she has sent it. */
export const DEADLINE_SEED: Record<Day, { id: string; submitted: boolean }[]> = {
  1: [],
  3: [{ id: "adtech-measurement-forum", submitted: false }],
  7: [
    { id: "adtech-measurement-forum", submitted: false },
    { id: "cmo-letter-roundup", submitted: false },
  ],
  20: [
    { id: "adtech-measurement-forum", submitted: false },
    { id: "commercial-strategy-summit", submitted: false },
  ],
};

const POST_ATTRIBUTION: DoneItem = {
  id: "post-attribution",
  kind: "post",
  title: "“We stopped counting clicks. Here’s what we count now.”",
  detail: `LinkedIn post · published ${onDay(2)}`,
  on: 2,
};
const PITCH_PODCAST: DoneItem = {
  id: "pitch-marketing-leaders",
  kind: "pitch",
  title: "Guest pitch to The Marketing Leaders podcast",
  detail: `Pitch · sent ${onDay(5)}`,
  on: 5,
  draft: "seed-guest-podcast",
};
const EVENT_BREAKFAST: DoneItem = {
  id: "event-measurement-breakfast",
  kind: "event",
  title: "Measurement Leaders breakfast, New York",
  detail: `Event · went ${onDay(6)}`,
  on: 6,
  saved: "attend-measurement-breakfast",
};

const PITCH_QUARTERLY: DoneItem = {
  id: "pitch-commercial-quarterly",
  kind: "pitch",
  title: "Op‑ed pitch to The Commercial Leader Quarterly",
  detail: `Pitch · sent ${onDay(9)}`,
  on: 9,
};

/** What she has logged by each day. On Day 20, a pitch she logged as still waiting on Day 11:
 *  more than a week on, Your Next Moves asks if there's news. */
export const LOG_SEED: Record<Day, Record<string, { title: string; kind: string; lines: { ask: string; said: string }[]; on: number }>> = {
  1: {},
  3: {},
  7: {},
  20: {
    [PITCH_QUARTERLY.id]: {
      title: PITCH_QUARTERLY.title,
      kind: "pitch",
      on: 11,
      lines: [
        { ask: "Was the pitch successful?", said: "Not yet, still waiting" },
        { ask: "Was there any feedback? Type what they said, or tap below.", said: "No feedback" },
      ],
    },
  },
};

/** Everything she has done so far that's waiting to be logged, newest first. Home shows the
 *  last three; View all shows them all. */
export const AWAITING: Record<Day, DoneItem[]> = {
  1: [],
  3: [POST_ATTRIBUTION],
  7: [EVENT_BREAKFAST, PITCH_PODCAST, POST_ATTRIBUTION],
  20: [
    { id: "pitch-cmo-letter", kind: "pitch", title: "Answer for The Oakmont CMO Letter roundup", detail: `Pitch · sent ${onDay(18)}`, on: 18 },
    PITCH_QUARTERLY,
    { id: "post-team", kind: "post", title: "“The analyst who changed how I run my team”", detail: `LinkedIn post · published ${onDay(15)}`, on: 15 },
    { id: "event-planning-meetup", kind: "event", title: "Planning Leaders meetup, online", detail: `Event · went ${onDay(12)}`, on: 12 },
    EVENT_BREAKFAST,
    PITCH_PODCAST,
    POST_ATTRIBUTION,
  ],
};

/** A pitch she marked submitted in Upcoming, as it shows in Awaiting Feedback. */
export const submittedItem = (id: string, name: string, day: number): DoneItem => ({
  id: `submitted-${id}`,
  kind: "pitch",
  title: `Pitch to ${name}`,
  detail: `Pitch · submitted ${onDay(day)}`,
  on: day,
});

/** A next move: what it is, why, and its one button. */
export type Move =
  | { kind: "check-in"; title: string; body: string; action: string }
  | { kind: "signals"; title: string; body: string; action: string }
  | { kind: "review"; title: string; body: string; action: string }
  /** A pitch she logged as still waiting, a week or more on: is there news? */
  | { kind: "follow-up"; id: string; title: string; body: string; action: string; item: DoneItem }
  | { kind: "opportunity"; eyebrow: string; opportunity: Opportunity }
  | { kind: "deadline"; title: string; body: string; action: string; opportunity: Opportunity }
  /** A win pops up over Home the first time she sees it, then waits as a card. Add the win adds
   *  one to the signal it counts towards. */
  | { kind: "win"; id: string; title: string; body: string; action: string; signal: string; /** The same win's reminder on Presence, set aside once she adds it here. */ reminder?: string };

export interface HomeDay {
  greeting: string;
  /** A line under the greeting, when the day has one. */
  note?: string;
  /** One a day: something to read, a podcast to listen to, or a talk to watch. */
  insight: Insight;
  moves: Move[];
}

const opp = (id: string) => OPPORTUNITIES.find((o) => o.id === id) ?? OPPORTUNITIES[0];
export interface Insight {
  medium: "read" | "listen" | "watch";
  quote: string;
  title: string;
  source: string;
  /** How long it runs, for a podcast or a talk. */
  length?: string;
  /** Where it is: the publication, the episode or the talk. Opens in a new tab. */
  href: string;
  /** Why it fits her, in a sentence: the card's green box, as on Insights. */
  fit: string;
}

const insight = (i: number): Insight => {
  const read = TODAYS_READS[i] ?? TODAYS_READS[0];
  return { medium: "read", quote: read.passage, title: read.title, source: publisherName(read.publisherId), href: PUBLISHER_SITES[read.publisherId], fit: READ_FIT[read.id]?.fit ?? read.reason };
};
const listen: Insight = { medium: "listen", ...LISTEN_WATCH.listen };
const watch: Insight = { medium: "watch", ...LISTEN_WATCH.watch };

const CHECK_IN_FIRST: Move = {
  kind: "check-in",
  title: "Have your first weekly check-in",
  body: "Let’s start things off by setting some goals and touching base on how your next few days are looking.",
  action: "Start my check-in",
};

const SIGNALS_FIRST: Move = {
  kind: "signals",
  title: "Add your Signal Picture",
  body: "Getting some baseline metrics, and keeping them updated, shows where your strengths are, where there are opportunities for growth, and how your momentum is tracking.",
  action: "Add my numbers",
};

export const HOME_DAYS: Record<Day, HomeDay> = {
  1: {
    greeting: `Good to see you, ${HOME_COPY.name}.`,
    insight: insight(0),
    moves: [
      CHECK_IN_FIRST,
      SIGNALS_FIRST,
      { kind: "opportunity", eyebrow: "Today’s top move", opportunity: opp("adtech-measurement-forum") },
      { kind: "opportunity", eyebrow: "Also a strong match", opportunity: opp("planning-leaders-conference") },
    ],
  },
  3: {
    greeting: `Welcome back, ${HOME_COPY.name}.`,
    insight: listen,
    moves: [
      { kind: "opportunity", eyebrow: "Today’s top move", opportunity: opp("attribution-is-broken") },
      { kind: "opportunity", eyebrow: "Also a strong match", opportunity: opp("marketing-leaders-podcast") },
      { kind: "opportunity", eyebrow: "Worth a look", opportunity: opp("cmo-letter-roundup") },
      { kind: "opportunity", eyebrow: "Also worth a look", opportunity: opp("scope-and-scale") },
    ],
  },
  7: {
    greeting: `It’s been a week, ${HOME_COPY.name}.`,
    note: "Time to look back, and set up the week ahead.",
    insight: watch,
    moves: [
      {
        kind: "check-in",
        title: "Your weekly check-in",
        body: "A quick look at the goals you set last week, what’s changed, and how the next few days are looking.",
        action: "Start my check-in",
      },
      { kind: "opportunity", eyebrow: "Today’s top move", opportunity: opp("commercial-strategy-summit") },
      { kind: "opportunity", eyebrow: "Also a strong match", opportunity: opp("commercial-leader-quarterly") },
    ],
  },
  20: {
    greeting: `Good to see you, ${HOME_COPY.name}.`,
    note: "Three weeks in. Your next weekly check-in is tomorrow.",
    insight: insight(3),
    moves: [
      {
        kind: "deadline",
        title: "Your talk pitch is due in 3 weeks",
        body: "Talk proposals for the AdTech Measurement Forum close Fri, Jan 15. Your draft is in the Workshop, ready to finish.",
        action: "Finish your pitch",
        opportunity: opp("adtech-measurement-forum"),
      },
      {
        kind: "win",
        id: "marketing-leaders-podcast",
        title: "A win to add",
        body: "Your guest spot on The Marketing Leaders podcast is confirmed. Add it to your Signal Picture so your momentum shows it.",
        action: "Add the win",
        signal: SAMPLE_WIN.signal,
        reminder: SAMPLE_WIN.id,
      },
      { kind: "opportunity", eyebrow: "Today’s top move", opportunity: opp("signal-and-noise") },
      { kind: "opportunity", eyebrow: "Also a strong match", opportunity: opp("scope-and-scale") },
    ],
  },
};

/** When a done item went out ("Sent Dec 20"), as its card's label row says it. */
export const doneWhen = (detail: string) => {
  const rest = detail.split(" · ").slice(1).join(" · ") || detail;
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

/** A done item's kind on its card: the action card's kind and the word (16 Dec). */
export const DONE_TAG: Record<DoneKind, { kind: "pitch" | "post" | "attend"; word: string }> = {
  pitch: { kind: "pitch", word: "Pitch" },
  post: { kind: "post", word: "Post" },
  event: { kind: "attend", word: "Event" },
};
