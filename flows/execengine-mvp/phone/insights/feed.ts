import { EARLIER_SAVED, TODAYS_READS, type BriefingRead } from "@/mock/briefing";
import { OPPORTUNITIES, SPARK_IDEAS, type Opportunity } from "@/mock/eric";
import { dayDate, type Day } from "@/flows/execengine-mvp/phone/home/home-days";

/**
 * Erik Lite's Insights & Opportunities as a feed (Erik, 3 Dec): newest first, three to five new
 * picks every morning, each stamped with when it came in. Four kinds, and she can filter by them:
 * Read (an article), Pitch (a stage, a show or the press), Post (something to write on LinkedIn)
 * and Attend (an event to go to). The feed keeps the last seven days.
 */
export type FeedKind = "read" | "pitch" | "post" | "attend";

export const FEED_KINDS: readonly { id: FeedKind; label: string; icon: "book" | "send" | "linkedin" | "calendar" }[] = [
  { id: "read", label: "Read", icon: "book" },
  { id: "pitch", label: "Pitch", icon: "send" },
  { id: "post", label: "Post", icon: "linkedin" },
  { id: "attend", label: "Attend", icon: "calendar" },
];

export interface PostIdea {
  id: string;
  title: string;
  why: string;
  /** A first line she could start from. */
  opener: string;
}

export interface EventToAttend {
  id: string;
  name: string;
  /** What going gets her, in a phrase. */
  value: string;
  why: string;
  date: string;
  where: string;
  site: string;
}

export type FeedItem =
  | { kind: "read"; id: string; read: BriefingRead }
  | { kind: "pitch"; id: string; opp: Opportunity }
  | { kind: "post"; id: string; post: PostIdea }
  | { kind: "attend"; id: string; event: EventToAttend };

const attribution = OPPORTUNITIES.find((o) => o.id === "attribution-is-broken");
const dashboard = SPARK_IDEAS.find((s) => s.id === "dashboard-post");

const POSTS: PostIdea[] = [
  {
    id: "post-attribution-reply",
    title: attribution ? `Reply to ${attribution.name}` : "Reply to this week’s attribution debate",
    why: attribution?.why ?? "Measurement is the thing you want to be known for.",
    opener: "Attribution isn’t broken. We’re just asking it the wrong question.",
  },
  {
    id: "post-dashboard",
    title: dashboard?.title ?? "Post the dashboard you stopped using",
    why: dashboard?.why ?? "A story about what you stopped measuring is the kind of post that travels.",
    opener: "Last year we switched off our most-loved dashboard. Here’s what happened.",
  },
  {
    id: "post-planning",
    title: "Share what planning season taught your team",
    why: "Planning is on every marketing leader’s mind this month, and you lead it across three regions.",
    opener: "Three things I’d tell anyone running marketing planning for the first time.",
  },
  {
    id: "post-hire",
    title: "Credit the analyst who changed your mind",
    why: "Posts that credit someone on your team get twice the replies, and show how you lead.",
    opener: "The best measurement idea we had this year wasn’t mine.",
  },
  {
    id: "post-incrementality",
    title: "Explain incrementality in one example",
    why: "Your peers keep asking for it in plain words. One clear example could become your signature.",
    opener: "If you only remember one thing about incrementality, make it this.",
  },
  {
    id: "post-question",
    title: "Ask your network one sharp question",
    why: "A good question brings the people you want to know into your comments.",
    opener: "Marketing leaders: what’s one number you report that you no longer believe?",
  },
];

const EVENTS: EventToAttend[] = [
  {
    id: "attend-measurement-breakfast",
    name: "Measurement Leaders breakfast",
    value: "A small room of the people your goal names",
    why: "Twenty marketing and analytics leaders, and the host is looking for new faces.",
    date: "Wed 13 January 2027, 8:00 AM",
    where: "New York",
    site: "https://measurementleaders.example",
  },
  {
    id: "attend-cmo-roundtable",
    name: "CMO Roundtable: budgets in 2027",
    value: "Hear how CMOs are setting next year’s budgets",
    why: "It’s where the leaders two levels above you compare notes.",
    date: "Thu 21 January 2027, 6:00 PM",
    where: "Online",
    site: "https://cmoroundtable.example",
  },
  {
    id: "attend-adtech-mixer",
    name: "AdTech New York winter mixer",
    value: "Meet the AdTech side of your audience",
    why: "Your goal names AdTech, and you know few people there yet.",
    date: "Tue 26 January 2027, 6:30 PM",
    where: "New York",
    site: "https://adtechny.example",
  },
  {
    id: "attend-women-marketing",
    name: "Women in Marketing Leadership lunch",
    value: "A warm room, and a chance to be asked to speak next time",
    why: "Past speakers were mostly picked from the audience.",
    date: "Fri 5 February 2027, 12:00 PM",
    where: "New York",
    site: "https://wiml.example",
  },
  {
    id: "attend-analytics-summit",
    name: "Marketing Analytics Summit",
    value: "Two days on the thing you want to be known for",
    why: "Its speakers are the people writing about measurement now.",
    date: "Tue 16 – Wed 17 February 2027",
    where: "Boston",
    site: "https://marketinganalyticssummit.example",
  },
  {
    id: "attend-planning-webinar",
    name: "Planning Leaders webinar: the Q1 reset",
    value: "An easy first hour with the Planning Leaders crowd",
    why: "You’ve saved their conference. This is a light way to meet them first.",
    date: "Thu 11 February 2027, 1:00 PM",
    where: "Online",
    site: "https://planningleaders.example",
  },
  {
    id: "attend-brand-forum",
    name: "Brand & Performance Forum",
    value: "Where brand and performance leaders meet",
    why: "Your measurement view sits right between the two camps.",
    date: "Wed 3 March 2027",
    where: "Chicago",
    site: "https://brandperformance.example",
  },
];

const READS: FeedItem[] = [...TODAYS_READS, ...EARLIER_SAVED].map((read) => ({ kind: "read", id: read.id, read }));
const PITCHES: FeedItem[] = OPPORTUNITIES.filter((o) => o.pitch !== "LinkedIn post")
  .slice()
  .sort((a, b) => b.relevance - a.relevance)
  .map((opp) => ({ kind: "pitch", id: opp.id, opp }));
const POST_ITEMS: FeedItem[] = POSTS.map((post) => ({ kind: "post", id: post.id, post }));
const EVENT_ITEMS: FeedItem[] = EVENTS.map((event) => ({ kind: "attend", id: event.id, event }));

/** Every pick, the kinds taking turns. */
const POOL: FeedItem[] = (() => {
  const lists = [PITCHES, READS, POST_ITEMS, EVENT_ITEMS].map((l) => [...l]);
  const out: FeedItem[] = [];
  while (lists.some((l) => l.length)) for (const l of lists) if (l.length) out.push(l.shift()!);
  return out;
})();

/** How many arrive on a day: three to five, in a week that adds up to 28, the pool. */
const PER_DAY = [4, 3, 5, 4, 3, 5, 4];
const TIMES = ["7:30 AM", "9:10 AM", "11:45 AM", "2:20 PM", "4:50 PM"];
/** How many days the feed keeps. */
const KEEP = 7;

export interface FeedEntry {
  item: FeedItem;
  /** The day it came in, and when. */
  on: string;
  at: string;
}

/** The picks that came in on a day (Day 1 is the first), counted on from Day 1 so a day always
 *  has the same ones. */
function picksOn(n: number): FeedEntry[] {
  let start = 0;
  for (let d = 1; d < n; d++) start += PER_DAY[(d - 1) % 7];
  const count = PER_DAY[(n - 1) % 7];
  const date = dayDate(n as Day);
  // The day's best pick came in last, so it leads the day, newest first.
  return Array.from({ length: count }, (_, i) => ({ item: POOL[(start + i) % POOL.length], on: date, at: TIMES[count - 1 - i] }));
}

/** The feed on a day, newest first: that day's picks, then each day before, back a week. */
export function feedOn(day: Day): { date: string; entries: FeedEntry[] }[] {
  const days: { date: string; entries: FeedEntry[] }[] = [];
  for (let n = day; n >= Math.max(1, day - KEEP + 1); n--) days.push({ date: dayDate(n as Day), entries: picksOn(n) });
  return days;
}

/** Any pick, by its id: for the Library, which shows what she saved from the feed. */
export const feedItem = (id: string): FeedItem | undefined => [...READS, ...PITCHES, ...POST_ITEMS, ...EVENT_ITEMS].find((item) => item.id === id);
