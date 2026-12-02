/**
 * ExecEngine Lite: what ExecEngine makes of her go deeper answers (Kate, 2 Dec). Not her answers
 * read back, but a read on them: a name for where she is, why it matters, what her plan will lean
 * on, and her north star written fresh as one or two sentences. In the full product the advisor
 * writes this; here it is put together from her answers. Every line is a general pattern among
 * leaders at her level, never a fact about her it can't know.
 */

type Answers = Record<string, readonly string[]>;

interface Obstacle {
  /** The name ExecEngine gives where she is. */
  name: string;
  /** Why it matters, and the way out. */
  insight: string;
  /** What her first moves lean on; reads after "by". */
  lever: string;
}

const OBSTACLES: Record<string, Obstacle> = {
  "Not visible enough to senior leaders": {
    name: "the hidden performer",
    insight: "Your work is strong; it just isn’t reaching the rooms where decisions get made. Of all the gaps, this one closes fastest.",
    lever: "getting my work in front of the people who decide",
  },
  "No clear path to the next level": {
    name: "ready, without a map",
    insight: "You’re ready for more, but the next step isn’t written down anywhere. People in this spot move fastest when they start doing a slice of the next job before they have it.",
    lever: "naming what the next level looks like and doing a piece of it now",
  },
  "Too deep in the day-to-day": {
    name: "the trusted operator",
    insight: "Everyone relies on you, and that is exactly what keeps you where you are. The way out isn’t working harder; it’s making room for one piece of work that looks ahead.",
    lever: "making room each week for work that looks ahead",
  },
  "Hard to show my impact": {
    name: "the quiet achiever",
    insight: "The results are there; the story isn’t yet. Leaders back what they can repeat, so the work is putting your wins in their words.",
    lever: "putting my results in the words leaders use",
  },
  "A restructure has changed the picture": {
    name: "the early mover",
    insight: "A restructure resets who decides and what matters. The people who do well are the ones who move while the new shape is still forming.",
    lever: "moving early while the new shape is still forming",
  },
};

const NO_OBSTACLE: Obstacle = {
  name: "the builder",
  insight: "You know where you’re headed. The leaders who get there fastest make their progress visible as they go, not at the end.",
  lever: "making my progress visible as I go",
};

/** Where she wants to be in 12 months, as she'd say it after "I'll". */
const GOALS: Record<string, string> = {
  "In the bigger role": "be in the bigger role",
  "Clearly next in line for it": "be the obvious next choice for the bigger role",
  "Known beyond my own team": "be known well beyond my own team",
  "Leading a major initiative": "lead a major initiative",
  "Moved to another part of the company": "move to the part of the company I choose",
};

/** Her strength, after "who". */
const STRENGTHS: Record<string, { who: string; asset: string }> = {
  "I turn around what isn’t working": { who: "turns around what isn’t working", asset: "you turn around what isn’t working" },
  "I build teams that outgrow me": { who: "builds teams that outgrow me", asset: "you build teams that outgrow you" },
  "I deliver results at scale": { who: "delivers results at scale", asset: "you deliver results at scale" },
  "I connect the business across functions": { who: "connects the business across functions", asset: "you connect the business across functions" },
  "I bring clarity to complex situations": { who: "brings clarity to complex situations", asset: "you bring clarity to complex situations" },
};

const lowerFirst = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

function list(items: readonly string[]): string {
  return items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : (items[0] ?? "");
}

/** The first of her answers that ExecEngine has words for. */
function first<T>(picks: readonly string[] | undefined, table: Record<string, T>): T | undefined {
  return picks?.map((p) => table[p]).find(Boolean);
}

/**
 * ExecEngine's read, a line at a time: who she is right now (its name in **bold**), why it
 * matters, the asset she has, and what her plan will lean on.
 */
export function readFor(answers: Answers): string[] {
  const obstacle = first(answers.obstacle, OBSTACLES) ?? NO_OBSTACLE;
  const strength = first(answers.impact, STRENGTHS);
  const goal = first(answers.success, GOALS);
  const growth = answers.growth?.length ? list(answers.growth.map(lowerFirst)) : "";
  const lines = [`Here’s my read. Right now you’re **${obstacle.name}**.`, obstacle.insight];
  if (strength) lines.push(`Your edge: ${strength.asset}. That’s the thing to lead with, and most people at your level undersell it.`);
  const you = (text: string) => text.replace(/\bmy\b/g, "your").replace(/\bI\b/g, "you");
  lines.push(`So your first moves will focus on ${you(obstacle.lever)}${goal ? `, so a year from now you can ${you(goal)}` : ""}.`);
  if (growth) lines.push(`Along the way, we’ll build your ${growth}.`);
  return lines;
}

/** Her north star written fresh from her answers: one or two sentences, not a list. */
export function sharpenedFor(base: { role: string; direction: string; tenure?: string }, answers: Answers): string {
  const obstacle = first(answers.obstacle, OBSTACLES);
  const strength = first(answers.impact, STRENGTHS);
  const goal = first(answers.success, GOALS);
  const toward = lowerFirst(base.direction.trim().replace(/^i(’d|'d| would)? (want|like) to /i, "").replace(/[.]$/, ""));
  const role = base.role ? lowerFirst(base.role) : "";
  const article = /^[aeiou]/i.test(role) ? "an" : "a";
  const who = role ? `I’m ${article} ${role}${strength ? ` who ${strength.who}` : ""}${base.tenure ? `, with ${base.tenure}` : ""}` : "";
  const first_ = who ? `${who}, and I want to ${toward}.` : `I want to ${toward}.`;
  if (!goal && !obstacle) return first_;
  const next = goal ? `In the next 12 months, I’ll ${goal}` : "Next, I’ll get there";
  return `${first_} ${next}${obstacle ? ` by ${obstacle.lever}` : ""}.`;
}
