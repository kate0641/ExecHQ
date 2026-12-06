import type { IconName } from "@/components/primitives/Icon";

/**
 * Her first week in review, shown on Day 7 in place of updating her Signal Picture.
 * The week is Days 1 to 6, Thu 3 to Tue 8 Dec, and matches the rest of the prototype: her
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
  dates: "Thu 3 – Tue 8 Dec",
  close: "Close your week in review",
  hero: { value: "9", label: "moves this week", sub: "Across 5 of your 6 days" },
  madeHeading: "What you put out there",
  daysHeading: "Your week, day by day",
  daysLead: "Moves you made each day. Tap a day to see it.",
  dayRead: (day: string, n: number, what: string) => `${day}: ${n} ${n === 1 ? "move" : "moves"}${what ? `. ${what}` : ""}`,
  postHeading: "How your post landed",
  postTitle: "“We stopped counting clicks. Here’s what we count now.”",
  postLead: "Views on LinkedIn since you posted it on Fri 4 Dec.",
  postRead: (day: string, n: string) => `${day}: ${n} views in all`,
  postFacts: "21 reactions · 4 comments · 3 new followers",
  affirmationLabel: "Your progress",
  affirmation:
    "You showed up three different ways in your first week: a post people read, a pitch to a show your peers listen to, and a room of measurement leaders. Most people take a month to do one of those. You’ve started being known outside your company.",
  ideaLabel: "One idea for the week ahead",
  idea: "Turn your talk draft into a short LinkedIn article. You’ve already done the thinking, and an article gives the Forum’s reviewers something of yours to read before they decide.",
  ideaAction: "Write it in the Workshop",
  tableLabel: (what: string) => `${what}, as a table`,
  dayCol: "Day",
  movesCol: "Moves",
  viewsCol: "Views in all",
};

/** What she made this week, as tiles: articles published is zero, which the idea picks up. A tile
 *  that counts toward a signal wears that signal's icon from the Signal Picture: her pitch went to a
 *  podcast, so it wears the podcast's. Drafts and reads are no signal, so theirs are their own. */
export const WEEK_MADE: { label: string; value: number; icon: IconName }[] = [
  { label: "LinkedIn posts", value: 1, icon: "linkedin" },
  { label: "Pitches sent", value: 1, icon: "mic" },
  { label: "Events attended", value: 1, icon: "calendar" },
  { label: "Drafts written", value: 1, icon: "edit" },
  { label: "Articles published", value: 0, icon: "pencil" },
  { label: "Reads saved", value: 3, icon: "bookmark" },
];

/** Her moves each day, and what they were. */
export const WEEK_DAYS: { day: string; short: string; moves: number; what: string }[] = [
  { day: "Thu 3 Dec", short: "Thu", moves: 2, what: "Your first check-in, and your Signal Picture" },
  { day: "Fri 4 Dec", short: "Fri", moves: 2, what: "Your LinkedIn post, and a read" },
  { day: "Sat 5 Dec", short: "Sat", moves: 1, what: "Saved a read on planning season" },
  { day: "Sun 6 Dec", short: "Sun", moves: 0, what: "A day off" },
  { day: "Mon 7 Dec", short: "Mon", moves: 2, what: "Your podcast pitch, and a read saved" },
  { day: "Tue 8 Dec", short: "Tue", moves: 2, what: "The measurement breakfast, and your talk draft" },
];

/** Views on her post, in all, at the end of each day since she posted it. */
export const POST_VIEWS: { day: string; short: string; views: number }[] = [
  { day: "Fri 4 Dec", short: "Fri", views: 180 },
  { day: "Sat 5 Dec", short: "Sat", views: 410 },
  { day: "Sun 6 Dec", short: "Sun", views: 590 },
  { day: "Mon 7 Dec", short: "Mon", views: 720 },
  { day: "Tue 8 Dec", short: "Tue", views: 800 },
];
