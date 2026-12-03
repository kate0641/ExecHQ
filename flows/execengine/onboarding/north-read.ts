/**
 * ExecEngine Lite: what ExecEngine makes of her go deeper answers (Kate, 2 Dec). Not her answers
 * read back, but a read on them: a name for where she is, why it matters, what her first moves will lean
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
 * matters, the asset she has, and what her first moves lean on.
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
  if (base.picks.length > 1) lines.push("The other things you picked pull the same way, so one direction can serve all of them.");
  if (base.record) lines.push(`Your record backs it: ${base.record}. That’s worth leading with.`);
  lines.push(`So your first moves will focus on ${you(read.lever)}.`);
  return lines;
}

/** A role as it reads mid-sentence: exactly as she typed it ("Director of Marketing"). */
function inSentence(role: string): string {
  return role.trim();
}

/** Erik Lite: where she is going, as the "now" of her north star, in her voice. Keyed by the
 *  direction she picked. */
const NOW: Record<string, string> = {
  "Reach the C-suite within three years": "Now I’m aiming for the top table, within three years",
  "Take on a bigger leadership role": "Now I’m ready for more scope and a bigger leadership role",
  "Be seen as an executive": "Now I’m ready to be seen as an executive",
  "Nail an upcoming presentation": "Now I have one big moment to land: an upcoming presentation",
  "Make a move within my company": "Now I’m ready to make my move within the company",
  "Lead a bigger organization": "Now I’m ready to lead a bigger organization",
  "Carry more weight where I am": "Now I want to carry more weight, right where I am",
};

/** What has held her back, as she'd say it after "What’s held me back:". */
const HELD_BACK: Record<string, string> = {
  "Not visible enough to senior leaders": "I’m not yet visible enough to senior leaders",
  "No clear path to the next level": "there’s no clear path to the next level yet",
  "Too deep in the day-to-day": "I’m too deep in the day-to-day",
  "Hard to show my impact": "my impact is hard to show",
  "A restructure has changed the picture": "a restructure has changed the picture",
};

/** Who decides, as the start of a sentence. */
const DECIDES: Record<string, string> = {
  "My manager": "My manager makes the call",
  "My manager’s manager": "My manager’s manager makes the call",
  "The CEO": "The CEO makes the call",
  "A promotion panel": "A promotion panel makes the call",
};

const upperFirst = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const sentence = (text: string) => `${upperFirst(text.trim().replace(/[.]$/, ""))}.`;

/**
 * Erik Lite: her north star, written from what she has told ExecEngine and nothing it can't
 * know, with ExecEngine's read folded in. Who she is and what backs her (her role, her record
 * when she added her resume, her impact); where she is going now; then, as she adds details,
 * what success looks like, what has held her back and so where she'll focus, who decides, and
 * what she's building. Erik (2 Dec): impactful, not mad libs.
 */
export function sharpenedFor(
  /** typed: her own words for where she's going, beside what she picked. */
  base: { role: string; direction: string; picks?: readonly string[]; typed?: string; record?: string },
  answers: Answers = {}
): string {
  const role = base.role ? inSentence(base.role) : "";
  const article = /^(a|an|the)\s/i.test(role) ? "" : /^[aeiou]/i.test(role) ? "an " : "a ";
  // Every impact she picked that ExecEngine has words for.
  const strengths = (answers.impact ?? []).map((a) => STRENGTHS[a]).filter(Boolean);
  const strength = strengths.length ? { who: list(strengths.map((x) => x.who)), asset: list(strengths.map((x) => x.asset)) } : undefined;
  const lines: string[] = [];

  // Who she is, and what backs her.
  if (role) {
    const who = `I’m ${article}${role}${strength ? ` who ${strength.who}` : ""}`;
    // "a director with fourteen years…"; after a strength, a comma: "…who turns around what isn’t working, with…"
    lines.push(base.record ? `${who}${strength ? "," : ""} with ${base.record}.` : `${who}.`);
  } else if (base.record) {
    lines.push(sentence(base.record));
  } else if (strength) {
    lines.push(sentence(strength.asset.replace(/^you /, "I ").replace(/\byou\b/g, "me")));
  }
  if (base.record || strength) lines.push("My record speaks for itself.");
  const core = answers.strengths ?? [];
  if (core.length) lines.push(`My core ${core.length > 1 ? "strengths are" : "strength is"} ${list(core.map(lowerFirst))}.`);
  const known = answers.known?.[0];
  if (known) lines.push(`Today I’m known for ${lowerFirst(known)}.`);

  // Where she is going now: the first thing she picked, in her voice, then anything else.
  const picks = base.picks ?? [];
  const lead = picks.map((p) => NOW[p]).find(Boolean);
  const toward = (text: string) => lowerFirst(text.trim().replace(/^i(’d|'d| would)? (want|like) to /i, "").replace(/[.]$/, ""));
  if (lead) {
    const rest = picks.filter((p) => NOW[p] !== lead).map(toward);
    const also = [...rest, ...(base.typed?.trim() ? [toward(base.typed)] : [])];
    lines.push(`${lead}${also.length ? `, and to ${list(also)}` : ""}.`);
  } else if (base.direction.trim()) {
    lines.push(`Now I’m ready to ${toward(base.direction)}.`);
  }

  // What she has added: her goals first, as Presence lists them.
  const goals = answers.goals ?? [];
  if (goals.length) lines.push(`Over the next year or two, I want to ${list(goals.map(lowerFirst))}.`);
  const goal = first(answers.success, GOALS);
  const when = answers.when?.[0];
  if (goal) lines.push(`A year from now, I’ll ${goal}.`);
  else if (when && when !== "No set date") lines.push(`I want to get there ${lowerFirst(when)}.`);
  const obstacles = answers.obstacle ?? [];
  if (obstacles.length) {
    // Where she'll focus: the first of them ExecEngine has words for.
    const lever = obstacles.map((o) => OBSTACLES[o]?.lever).find(Boolean);
    const held = list(obstacles.map((o) => HELD_BACK[o] ?? lowerFirst(o)));
    lines.push(`What’s held me back: ${held}.${lever ? ` So I’ll focus on ${lever}.` : ""}`);
  }
  const decides = answers.decides?.[0];
  if (decides && DECIDES[decides]) lines.push(`${DECIDES[decides]}, so that’s who I’ll bring along.`);
  if (answers.growth?.length) lines.push(`I’m building my ${list(answers.growth.map(lowerFirst))}.`);

  return lines.join(" ");
}
