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
  lines.push(`So your first moves will focus on ${you(obstacle.lever)}${goal ? `, so a year from now you can ${you(goal)}` : ""}.`);
  if (growth) lines.push(`Along the way, we’ll build your ${growth}.`);
  return lines;
}

/** Where she wants to go, as ExecEngine reads it before she has gone deeper: a name, why it
 *  matters, and what her first moves lean on. Keyed by the direction she picked. */
const DIRECTIONS: Record<string, Obstacle> = {
  "Reach the C-suite within three years": {
    name: "aiming for the top table",
    insight: "Three years is a real timeline. The people who make it are already doing part of the job above them, and the people at the top know it.",
    lever: "doing part of the job above mine before I have it",
  },
  "Take on a bigger leadership role": {
    name: "ready for more scope",
    insight: "Bigger roles usually go to people who are already acting at that size. The fastest route is taking on work beyond your remit before it’s offered.",
    lever: "taking on work beyond my remit before it’s offered",
  },
  "Be seen as an executive": {
    name: "the operator becoming an executive",
    insight: "Being seen as an executive is less about your results than how you talk about them: the why, the trade-offs, the bigger picture.",
    lever: "talking about my work the way executives do",
  },
  "Nail an upcoming presentation": {
    name: "one moment to land",
    insight: "A big moment rewards preparation more than polish. Know the one thing you want the room to remember, and build everything around it.",
    lever: "preparing for it around the one thing I want remembered",
  },
  "Make a move within my company": {
    name: "moving inside",
    insight: "Moves inside a company happen through people more than postings. Someone on the other side has to know your name before a role opens.",
    lever: "getting known on the other side before a role opens",
  },
  "Lead a bigger organization": {
    name: "ready to run more",
    insight: "Leading a bigger organization means leading through other leaders. The proof is doing that at the scale you have now.",
    lever: "leading through other leaders at the scale I have now",
  },
  "Carry more weight where I am": {
    name: "more say, right where you are",
    insight: "Weight comes from being in the conversation before decisions are made, not after. That’s a habit, and it can be built.",
    lever: "getting into the conversation before decisions are made",
  },
};

const NO_DIRECTION: Obstacle = {
  name: "the builder",
  insight: "You’ve said where you’re headed in your own words, which is a strong start. The leaders who get there fastest make their progress visible as they go.",
  lever: "making my progress visible as I go",
};

const you = (text: string) => text.replace(/\bmy\b/g, "your").replace(/\bmine\b/g, "yours").replace(/\bI\b/g, "you");

/**
 * ExecEngine's first read, after Continue, from her role and where she wants to go: a name, why it
 * matters, her record when she added her resume, and what her first moves lean on.
 */
export function firstRead(base: { picks: readonly string[]; record?: string }): string[] {
  const read = first(base.picks, DIRECTIONS) ?? NO_DIRECTION;
  const lines = [`Here’s my read. You’re **${read.name}**.`, read.insight];
  if (base.picks.length > 1) lines.push("The other things you picked pull the same way, so one plan can serve all of them.");
  if (base.record) lines.push(`Your record backs it: ${base.record}. That’s worth leading with.`);
  lines.push(`So your first moves will focus on ${you(read.lever)}.`);
  return lines;
}

/** A role as it reads mid-sentence: a listed one in lower case, her own ("VP of Operations") as she wrote it. */
function inSentence(role: string): string {
  return /^[A-Z][a-z]/.test(role) ? lowerFirst(role) : role;
}

/** Her north star written fresh: who she is and where she's going, then how she'll get there. Her
 *  go deeper answers sharpen it when she has them. Not a list of what she said. */
export function sharpenedFor(base: { role: string; direction: string; picks?: readonly string[]; tenure?: string }, answers: Answers = {}): string {
  const obstacle = first(answers.obstacle, OBSTACLES) ?? first(base.picks, DIRECTIONS);
  const strength = first(answers.impact, STRENGTHS);
  const goal = first(answers.success, GOALS);
  const toward = lowerFirst(base.direction.trim().replace(/^i(’d|'d| would)? (want|like) to /i, "").replace(/[.]$/, ""));
  const role = base.role ? inSentence(base.role) : "";
  const article = /^(a|an|the)\s/i.test(role) ? "" : /^[aeiou]/i.test(role) ? "an " : "a ";
  const who = role ? `I’m ${article}${role}${strength ? ` who ${strength.who}` : ""}${base.tenure ? `, with ${base.tenure}` : ""}` : "";
  const first_ = who ? `${who}, and I want to ${toward}.` : `I want to ${toward}.`;
  if (!goal && !obstacle) return first_;
  const next = goal ? `In the next 12 months, I’ll ${goal}` : "I’ll get there";
  return `${first_} ${next}${obstacle ? ` by ${obstacle.lever}` : ""}.`;
}
