import type { ActionStep } from "@/mock/plan";

/**
 * ExecEngine Lite, Home's plan trail (option A, Kate 2 Dec): sample words for what came of a move,
 * and for how today's move went and the move each answer leads to. In the full product the advisor
 * writes these from what she tells it; here they are written out. Every next move stays inside her
 * plan: where it is one of the plan's own moves it is named by id.
 */

/** What came of a move she has done, as she told ExecEngine, where the sample says; otherwise what
 *  the move left her with. ExecEngine knows only what she tells it, so these are her answers. */
const CAME_OF: Record<string, string> = {
  "use-story": "People started describing your work in your words.",
  "q1-review": "You’re on a project beyond your team.",
};

export function cameOf(step: ActionStep): string {
  return CAME_OF[step.id] ?? step.outcome;
}

export interface TrailOutcome {
  /** Her answer to "How did it go?". */
  answer: string;
  /** The next move: one of the plan's own moves by id, or written out. */
  next: { id: string } | { title: string };
  /** Why that move follows from her answer. */
  why: string;
}

/** Today's moves with answers written for them. */
const OUTCOMES: Record<string, TrailOutcome[]> = {
  "brief-manager": [
    {
      answer: "My manager wants to take it further",
      next: { id: "share-result-up" },
      why: "Your manager is carrying your case. Being known two levels up keeps it yours.",
    },
    {
      answer: "My manager asked for more proof",
      next: { id: "add-wins" },
      why: "Your manager is on your side and needs evidence to argue with.",
    },
    {
      answer: "It hasn’t come up yet",
      next: { title: "Send the brief with a line asking for 15 minutes" },
      why: "It puts it in front of your manager without waiting for the right moment.",
    },
  ],
};

/** Any other move: it went well and the plan moves on, or it stays today's move a while longer. */
function generic(today: ActionStep, after: ActionStep | undefined): TrailOutcome[] {
  return [
    {
      answer: "It went well",
      next: after ? { id: after.id } : { title: "Talk with ExecEngine about what comes next" },
      why: after ? "It landed, so your plan moves on." : "That was the last move on your plan for now.",
    },
    {
      answer: "It needs another go",
      next: { id: today.id },
      why: "Worth a second try, a different way, before moving on.",
    },
    {
      answer: "It didn’t happen",
      next: { id: today.id },
      why: "It stays today’s move until it does.",
    },
  ];
}

export function outcomesFor(today: ActionStep, after: ActionStep | undefined): TrailOutcome[] {
  return OUTCOMES[today.id] ?? generic(today, after);
}
