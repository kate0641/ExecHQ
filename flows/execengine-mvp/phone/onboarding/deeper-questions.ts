/** One of ExecEngine's questions, as Erik Lite's onboarding asks it (Erik, 3 Dec). */
interface AgentQuestion {
  id: string;
  ask: string;
  options: readonly string[];
  /** ExecEngine's reply to her answer, before the next question: what it hears, and why it matters. */
  react?: (answer: string) => string;
  /** How many she can pick; any number unless said. */
  max?: number;
  /** An open question has no options. ExecEngine gives this example after asking, and she
   *  answers in her own words or skips. */
  example?: string;
}

/**
 * Eric's four questions, open-ended (Erik, 3 Dec): asked by I can't decide in onboarding, and
 * again by the weekly check-in on Home. No options to tap: ExecEngine asks, gives an example, and
 * she answers in her own words, or skips. Each answer gets a reply.
 */
export interface OpenQuestion extends AgentQuestion {
  /** What the check-in calls it when it brings her answer back. */
  topic: string;
}

/** ExecEngine's reply to her own words: the first that fits what she said, or its general one. */
export function replyTo(pairs: [RegExp, string][], general: string) {
  return (answer: string) => pairs.find(([words]) => words.test(answer))?.[1] ?? general;
}

export const AGENT_QUESTIONS: OpenQuestion[] = [
  {
    id: "obstacle",
    topic: "Biggest career obstacle",
    ask: "What’s your biggest career obstacle right now?",
    example: "I’m not being considered for board roles despite my experience",
    options: [],
    react: replyTo(
      [
        [/\b(board|considered|overlooked|passed over)/i, "That’s a frustrating spot, and a common one: the experience is there, but the people choosing don’t yet see you in that seat. That’s about visibility and positioning more than credentials, and both can be worked on."],
        [/\b(visible|visibility|seen|noticed)/i, "That’s one of the most common blocks at your level. The work is usually strong; the people deciding just don’t see enough of it. Visibility moves faster than most things."],
        [/\b(path|next level|stuck|plateau)/i, "That’s often because the next level isn’t a bigger version of your job, it’s a different one. Naming what it looks like is half the work."],
        [/\b(day-to-day|busy|time|bandwidth|operational)/i, "Common for strong operators: being relied on can keep you where you are. Your plan can protect a little time each week for work that looks ahead."],
      ],
      "Thanks, that’s useful. Knowing what’s in the way tells me where your plan should start.",
    ),
  },
  {
    id: "success",
    topic: "Success in 12 months",
    ask: "What does success look like in 12 months?",
    example: "Named to one board, keynote at one major conference",
    options: [],
    react: replyTo(
      [
        [/\b(board|keynote|conference|speak)/i, "Good, that’s concrete. Board seats and stages tend to go to people already known for a point of view, so we’ll build that alongside the asks."],
        [/\b(promot|role|title|vp|director|chief|c-suite)/i, "A clear goal. Twelve months is a real window for a step up, as long as the people who decide know you want it."],
        [/\b(team|lead|scope|organization)/i, "Good. More scope usually follows people already acting at that size, so that’s where we’ll start."],
      ],
      "Good. That gives us something clear to aim at.",
    ),
  },
  {
    id: "growth",
    topic: "Core growth goals",
    ask: "What are your core growth goals?",
    example: "Become a more respected event speaker, create content that generates meaningful engagement",
    options: [],
    react: replyTo(
      [
        [/\b(speak|speaker|content|engagement|writing|audience)/i, "Those go well together: content builds the audience, and speaking turns it into reputation. Both get better with steady practice, which is exactly what a daily plan is for."],
        [/\b(strateg|presence|influence|executive)/i, "That’s what most separates the next level from this one, and it can be practised. I’ll build it into your daily moves."],
      ],
      "Good ones to grow. I’ll keep them in mind for your daily moves.",
    ),
  },
  {
    id: "impact",
    topic: "Leadership impact",
    ask: "How would you describe your leadership impact? (optional)",
    example:
      "I lead a team of 35 across 3 regions. Known for developing talent and driving cross-functional alignment — working on being more visible at the executive level.",
    options: [],
    react: replyTo(
      [
        [/\b(develop|talent|coach|mentor|grow)/i, "That’s exactly what senior leaders look for: someone who makes other people better. It’s worth saying out loud more often."],
        [/\b(cross-functional|alignment|across)/i, "Connecting the business across teams is already an executive skill. It belongs at the front of your story."],
      ],
      "That’s a strong way to put it. It belongs in your positioning.",
    ),
  },
];
