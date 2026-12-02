import type { ActionStep } from "@/mock/plan";

/**
 * ExecEngine Lite's own words for the plan's moves (Kate, 2 Dec). In Lite, ExecEngine knows only
 * what she told it in onboarding: not her calendar, not a 1:1, a check-in, a planning review or a
 * workstream. So every move is something she can do any week to build momentum, and its why rests
 * on what the move does, not on a date. The real product's moves are unchanged; Lite reads them
 * through `liteStep`.
 */
type Words = Partial<Pick<ActionStep, "title" | "whyThis" | "whyNow" | "outcome">>;

const WORDS: Record<string, Words> = {
  "use-story": {
    title: "Share your leadership story with someone new",
    whyThis: "Saying what you lead, in your own words, is how other people start to repeat it.",
    whyNow: "Your story is written, so it’s ready to use.",
    outcome: "You’ve said what you lead, out loud, to someone who matters to your next step.",
  },
  "brief-manager": {
    title: "Brief your manager on the scope you want next",
    whyThis: "A one-page brief turns any conversation with your manager into one about scope.",
    whyNow: "Saying what you want early puts you in mind before new work is handed out.",
    outcome: "A one-page brief your manager can read and pass on.",
  },
  "add-wins": {
    title: "Write down 3 recent wins",
    whyThis: "Every draft after this one gets sharper.",
    whyNow: "Five minutes, while they’re fresh.",
    outcome: "Three recent wins your drafts can draw on.",
  },
  "q1-review": {
    title: "Put yourself forward for work beyond your team",
    whyThis: "Leading work across teams is the broader scope you want, in practice.",
    whyNow: "New work tends to go to the people who ask for it first.",
    outcome: "Your name is in for work beyond your team.",
  },
  "cross-functional": {
    title: "Find one problem across teams you could own",
    whyThis: "Owning something across teams shows the remit you want before you have it.",
    whyNow: "Naming it first is how it becomes yours.",
  },
  "scope-case": {
    whyThis: "Your results on paper make your case when you’re not in the room.",
    whyNow: "It takes a few weeks to build, so it’s worth starting before you need it.",
    outcome: "A documented case for broader scope, ready when a role comes up.",
  },
  "ask-manager-scope": {
    whyNow: "Hearing theirs early shapes everything you do next.",
  },
  "share-result-up": {
    whyNow: "The people who decide on scope back work they’ve already seen.",
  },
  "sponsor-conversation": {
    title: "Plan a conversation with a senior sponsor",
    whyThis: "A sponsor speaks for you in rooms you’re not in.",
    whyNow: "Sponsors back people they already know, so the first conversation matters.",
    outcome: "A plan for your first conversation with a senior sponsor.",
  },
  "map-decision-makers": {
    whyNow: "Knowing who decides tells you who to be in front of.",
  },
  "name-successor": {
    whyNow: "Showing who could take your place makes moving up an easy yes.",
  },
  bio: {
    whyThis: "It’s what goes ahead of you: to senior leaders, an event, a new team.",
  },
  "stakeholder-map": {
    title: "Map what each team around you needs to hear",
    whyThis: "Leading across teams starts with knowing what each one needs to hear from you.",
    whyNow: "Every message you send after it lands better.",
    outcome: "A message map for each team you work with.",
  },
  "speaking-proposal": {
    title: "Draft a talk proposal for an event in your field",
    whyNow: "Calls for speakers open months ahead, so a draft ready to go puts you in early.",
    outcome: "A talk proposal, ready to send.",
  },
  "read-briefing": {
    whyNow: "It names what is moving in your field, so you can speak to it.",
  },
};

/** A move in Lite's words: its title, why and outcome, and one line of why from the two. */
export function liteStep<T extends { id: string; homeTitle?: string } | undefined>(step: T): T {
  if (!step) return step;
  const words = WORDS[step.id];
  if (!words) return step;
  const merged = { ...step, ...words } as Words & { id: string };
  return {
    ...merged,
    // Home's longer title said when (her next 1:1); Lite's title stands on its own.
    homeTitle: words.title ? undefined : step.homeTitle,
    whyLine: [merged.whyThis, merged.whyNow].filter(Boolean).join(" "),
  } as unknown as T;
}
