import type { IconName } from "@/components/primitives/Icon";

/**
 * Her first week in review, shown on Day 7 in place of updating her Signal Picture.
 * The week is Days 1 to 6, Dec 3 to 8, and matches the rest of the prototype: her
 * LinkedIn post on Day 2, her podcast pitch on Day 5, the measurement breakfast on Day 6, the
 * talk draft she kept on Day 6, and the three reads she saved.
 */

export const WEEK_REVIEW_COPY = {
  card: {
    title: "Your first week in review",
    body: "Nine moves in six days. See what you put out there, how it landed, and one idea for the week ahead.",
    time: "2 minutes",
    action: "See your week",
  },
  heading: "Your first week in review",
  dates: "Dec 3 – 8",
  close: "Close your week in review",
  hero: { value: "9", label: "moves this week", sub: "Across 5 of your 6 days" },
  madeHeading: "What you put out there",
  daysHeading: "Your week, day by day",
  daysLead: "Moves you made each day. Tap a day to see it.",
  dayRead: (day: string, n: number, what: string) => `${day}: ${n} ${n === 1 ? "move" : "moves"}${what ? `. ${what}` : ""}`,
  postHeading: "How your post landed",
  postTitle: "“We stopped counting clicks. Here’s what we count now.”",
  /** Over the post's card, and its link to the post in her Library (14 Dec). */
  postMeta: "LinkedIn post · published Dec 4",
  postOpen: "See it in your Library",
  postLead: "Views on LinkedIn since you posted it on Dec 4.",
  postRead: (day: string, n: string) => `${day}: ${n} views in all`,
  postFacts: "21 reactions · 4 comments · 3 new followers",
  affirmationLabel: "Your progress",
  affirmation:
    "You showed up three different ways in your first week: a post people read, a pitch to a show your peers listen to, and a room of measurement leaders. Most people take a month to do one of those. You’ve started being known outside your company.",
  ideaLabel: "One idea for the week ahead",
  idea: "Turn your talk draft into a short LinkedIn post. You’ve already done the thinking, and a post gives the Forum’s reviewers something of yours to read before they decide.",
  ideaAction: "Write it in the Workshop",
  tableLabel: (what: string) => `${what}, as a table`,
  dayCol: "Day",
  movesCol: "Moves",
  viewsCol: "Views in all",
  /** To take the week away: Download, Copy and Share, and what each did. */
  download: "Download",
  copy: "Copy",
  share: "Share",
  copied: "Copied, ready to paste.",
  shareCopied: "Copied, so you can paste it where you want to share it.",
  downloaded: "Downloaded.",
};

/** What she made this week, as tiles: articles published is zero, which the idea picks up. A tile
 *  that counts toward a signal wears that signal's icon from the Signal Picture: her pitch went to a
 *  podcast, so it wears the podcast's. Drafts and reads are no signal, so theirs are their own. */
export const WEEK_MADE: { label: string; value: number; icon: IconName }[] = [
  { label: "LinkedIn posts", value: 1, icon: "linkedin" },
  { label: "Pitches submitted", value: 1, icon: "mic" },
  { label: "Events attended", value: 1, icon: "calendar" },
  { label: "Drafts written", value: 1, icon: "edit" },
  { label: "Articles published", value: 0, icon: "pencil" },
  { label: "Reads saved", value: 3, icon: "bookmark" },
];

/** Her moves each day, and what they were. */
export const WEEK_DAYS: { day: string; short: string; moves: number; what: string }[] = [
  { day: "Dec 3", short: "Thu", moves: 2, what: "Your first check-in, and your Signal Picture" },
  { day: "Dec 4", short: "Fri", moves: 2, what: "Your LinkedIn post, and a read" },
  { day: "Dec 5", short: "Sat", moves: 1, what: "Saved a read on planning season" },
  { day: "Dec 6", short: "Sun", moves: 0, what: "A day off" },
  { day: "Dec 7", short: "Mon", moves: 2, what: "Your podcast pitch, and a read saved" },
  { day: "Dec 8", short: "Tue", moves: 2, what: "The measurement breakfast, and your talk draft" },
];

/** Views on her post, in all, at the end of each day since she posted it. */
export const POST_VIEWS: { day: string; short: string; views: number }[] = [
  { day: "Dec 4", short: "Fri", views: 180 },
  { day: "Dec 5", short: "Sat", views: 410 },
  { day: "Dec 6", short: "Sun", views: 590 },
  { day: "Dec 7", short: "Mon", views: 720 },
  { day: "Dec 8", short: "Tue", views: 800 },
];

/** One week in review, everything that differs from week to week. */
export interface WeekReviewWeek {
  n: number;
  heading: string;
  dates: string;
  hero: { value: string; label: string; sub: string };
  made: { label: string; value: number; icon: IconName }[];
  days: { day: string; short: string; moves: number; what: string }[];
  postHeading: string;
  postTitle: string;
  postLead: string;
  postViews: { day: string; short: string; views: number }[];
  postFacts: string;
  affirmation: string;
  idea: string;
  ideaAction: string;
}

export const WEEK_1: WeekReviewWeek = {
  n: 1,
  heading: WEEK_REVIEW_COPY.heading,
  dates: WEEK_REVIEW_COPY.dates,
  hero: WEEK_REVIEW_COPY.hero,
  made: WEEK_MADE,
  days: WEEK_DAYS,
  postHeading: WEEK_REVIEW_COPY.postHeading,
  postTitle: WEEK_REVIEW_COPY.postTitle,
  postLead: WEEK_REVIEW_COPY.postLead,
  postViews: POST_VIEWS,
  postFacts: WEEK_REVIEW_COPY.postFacts,
  affirmation: WEEK_REVIEW_COPY.affirmation,
  idea: WEEK_REVIEW_COPY.idea,
  ideaAction: WEEK_REVIEW_COPY.ideaAction,
};

/**
 * Her second week, Days 7 to 13, Dec 9 to 15, matching the rest of the prototype: her
 * weekly check-in on Day 7, The Commercial Strategy Summit saved to Upcoming, her talk draft for the
 * AdTech Measurement Forum, the Planning Leaders meetup on Day 12, and two reads saved. No post or
 * pitch went out; her first post kept finding readers.
 */
export const WEEK_2: WeekReviewWeek = {
  n: 2,
  heading: "Your second week in review",
  dates: "Dec 9 – 15",
  hero: { value: "6", label: "moves this week", sub: "Across 5 of your 7 days" },
  made: [
    { label: "LinkedIn posts", value: 0, icon: "linkedin" },
    { label: "Pitches submitted", value: 0, icon: "mic" },
    { label: "Events attended", value: 1, icon: "calendar" },
    { label: "Drafts written", value: 1, icon: "edit" },
    { label: "Articles published", value: 0, icon: "pencil" },
    { label: "Reads saved", value: 2, icon: "bookmark" },
  ],
  days: [
    { day: "Dec 9", short: "Wed", moves: 2, what: "Your weekly check-in, and The Commercial Strategy Summit saved" },
    { day: "Dec 10", short: "Thu", moves: 1, what: "Saved a read on scope and scale" },
    { day: "Dec 11", short: "Fri", moves: 1, what: "Worked on your talk draft for the AdTech Measurement Forum" },
    { day: "Dec 12", short: "Sat", moves: 0, what: "A day off" },
    { day: "Dec 13", short: "Sun", moves: 0, what: "A day off" },
    { day: "Dec 14", short: "Mon", moves: 1, what: "The Planning Leaders meetup, online" },
    { day: "Dec 15", short: "Tue", moves: 1, what: "Saved a read on planning season" },
  ],
  postHeading: "How your post is still landing",
  postTitle: WEEK_REVIEW_COPY.postTitle,
  postLead: "Views on LinkedIn in its second week, in all since you posted it.",
  postViews: [
    { day: "Dec 9", short: "Wed", views: 860 },
    { day: "Dec 10", short: "Thu", views: 920 },
    { day: "Dec 11", short: "Fri", views: 960 },
    { day: "Dec 12", short: "Sat", views: 980 },
    { day: "Dec 13", short: "Sun", views: 990 },
    { day: "Dec 14", short: "Mon", views: 1010 },
    { day: "Dec 15", short: "Tue", views: 1030 },
  ],
  postFacts: "28 reactions · 6 comments · 5 new followers",
  affirmation:
    "A quieter week out loud, and a useful one underneath. You set up the month at your check-in, put The Commercial Strategy Summit on your list, and showed up to a room of planning leaders. Your first post kept finding readers a week on, past a thousand views.",
  idea: "You haven’t posted since your first week. Write up one thing you heard at the Planning Leaders meetup while it’s fresh: a short post keeps your name in front of the people you met.",
  ideaAction: "Write it in the Workshop",
};

/**
 * Her past weeks, as Presence keeps them so nothing from Home goes away: each week's week in review
 * once it is out, and its weekly check-in if she hasn't had it. Check-ins come on Days 1, 7 and 14,
 * and each week's review on the first day of the next. The prototype has no Day 14, so its check-in
 * counts as had (its week in review shows from Day 20); Days 1 and 7 count as had once she has finished them in this browser.
 */
export const PAST_WEEKS_COPY = {
  heading: "Your past weeks",
  lede: "Each week in review, and any check-in you haven’t had yet. They stay here.",
  weekName: (n: number) => `Week ${n}`,
  reviewAction: "See your week",
  reviewName: (n: number) => `See your week in review, week ${n}`,
  checkInTitle: (first: boolean) => (first ? "Your first weekly check-in" : "Your weekly check-in"),
  checkInDetail: "Not had yet. It still counts, and it shapes your Next Moves.",
  checkInAction: "Start my check-in",
  checkInName: (n: number) => `Start your check-in for week ${n}`,
  earlier: (week: string) => (week ? `Earlier week, ${week}` : "Earlier week, none before this one"),
  later: (week: string) => (week ? `Later week, ${week}` : "Later week, this is the newest"),
};

/** A tile's label mid-sentence: "1 LinkedIn post", "2 pitches sent". Names keep their capitals,
 *  and one of something is singular. */
function madeInLine(label: string, value: number): string {
  const words = label.split(" ");
  const said = words.map((w, i) => (i === 0 && /^[A-Z][a-z]*$/.test(w) ? w.toLowerCase() : w)).join(" ");
  return value === 1 ? said.replace(/\b(\w+?)(?:(?<=ch)es|s)\b/, "$1") : said;
}

/** A week in review as text, to copy, share or download: its headline, what she made, her
 *  progress and the idea for the week ahead. */
export function reviewText(week: WeekReviewWeek): string {
  return [
    `${week.heading}, ${week.dates}`,
    `${week.hero.value} ${week.hero.label}. ${week.hero.sub}.`,
    `${WEEK_REVIEW_COPY.madeHeading}: ${week.made.map((m) => `${m.value} ${madeInLine(m.label, m.value)}`).join(", ")}.`,
    `${WEEK_REVIEW_COPY.affirmationLabel}: ${week.affirmation}`,
    `${WEEK_REVIEW_COPY.ideaLabel}: ${week.idea}`,
  ].join("\n\n");
}

export interface PastWeekPlan {
  n: number;
  dates: string;
  /** The day her check-in for this week came, on Home. */
  checkInDay: number;
  /** The day this week's review comes out, and what it says in a line; none written yet, none shown. */
  review: { day: number; week: WeekReviewWeek; summary: string } | null;
}

export const PAST_WEEKS: readonly PastWeekPlan[] = [
  { n: 1, dates: "Dec 3 – 8", checkInDay: 1, review: { day: 7, week: WEEK_1, summary: "Nine moves in six days." } },
  { n: 2, dates: "Dec 9 – 15", checkInDay: 7, review: { day: 14, week: WEEK_2, summary: "Six moves, and a room of planning leaders." } },
];

/** The week whose review is out on a day: from the day it comes out until the next one. Home
 *  gives it a card in Your Next Moves. */
export function reviewOn(day: number): PastWeekPlan | undefined {
  return [...PAST_WEEKS].reverse().find((w) => w.review && w.review.day <= day && day - w.review.day < 7);
}

/** Its card on Home: the first week's as written, the others from what the week says in a line. */
export const reviewCard = (w: PastWeekPlan) =>
  w.n === 1
    ? WEEK_REVIEW_COPY.card
    : { ...WEEK_REVIEW_COPY.card, title: w.review!.week.heading, body: `${w.review!.summary} See what you put out there, how it landed, and one idea for the week ahead.` };

/** The days whose check-in the prototype takes as had, whatever this browser kept. */
export const CHECK_INS_TAKEN_AS_HAD: readonly number[] = [14];
