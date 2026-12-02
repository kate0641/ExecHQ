import { initialPlanState, liveSteps } from "@/lib/action-steps";
import { liteStep } from "@/flows/erik-lite/moves";
import { useLiteLoop } from "@/flows/erik-lite/records";
import { useRoadmapChoices, planStepsKey, useSavedSteps } from "@/lib/plan-store";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { currentStageIndex, isDone as isActionDone } from "@/lib/rings";
import { PLAN_TEMPLATES, recommendPlan } from "@/mock/onboarding";
import { roadmapFor } from "@/mock/plan";
import { ACTIONS } from "@/mock/plan-stub";
import type { ActionStep } from "@/mock/plan";

/** Where her plan starts: what onboarding's last page shows. */
export interface PlanStart {
  planName: string;
  /** What the plan does, in a phrase: "Increase leadership scope". */
  planFormal: string;
  /** Why she has it, from her direction. */
  why: string;
  stageNumber: number;
  stageCount: number;
  stageTitle: string;
  /** The plan's first stage, where a plan made just now begins. */
  firstStageTitle: string;
  move: {
    title: string;
    why: string;
    effort: string;
    /** Where working on it starts, when it has a tool; otherwise it is answered on the Plan. */
    href: string | null;
  } | null;
}

/** Every move on her plan, done or not, in the order the Plan shows them, read the way Lite's Plan reads them. */
export function usePlanMoves(): { step: ActionStep; done: boolean }[] {
  const loop = useLiteLoop();
  const choices = useRoadmapChoices(loop.id);
  const savedSteps = useSavedSteps(planStepsKey(loop.id, choices));
  const switched = Boolean(choices?.history.length);
  const state = savedSteps?.state ?? (switched ? { ...initialPlanState(loop.today), shown: [], decisions: {} } : initialPlanState(loop.today));
  return liveSteps(state).map((step) => ({ step: liteStep(step), done: isActionDone(step, loop.records, loop.tasks) }));
}

/** Her plan's moves still to do. */
export function useOpenMoves(): ActionStep[] {
  return usePlanMoves()
    .filter((m) => !m.done)
    .map((m) => m.step);
}

/** Whether a move opens a tool (or a draft it already has), so Get started goes there. */
export function moveHref(step: ActionStep, links: ReturnType<typeof usePlaybookLinks>): string | null {
  return links.hasDraft(step.id) || step.playbookTool || step.kind === "reading" ? links.forStep(step.id) : null;
}

/**
 * ExecEngine Lite: her plan, its stage and its first move, read the way Lite's Plan reads them
 * (flows/lite/plan/usePlanPage), so the last page of onboarding and the Plan agree.
 */
export function usePlanStart(direction: string): PlanStart {
  const loop = useLiteLoop();
  const links = usePlaybookLinks();
  const choices = useRoadmapChoices(loop.id);
  const planId = choices?.planId ?? loop.account.plan.id;
  const first = useOpenMoves()[0];
  const stages = roadmapFor(planId);
  const here = Math.min(currentStageIndex(loop.records, stages.length, ACTIONS, loop.tasks), Math.max(0, stages.length - 1));
  const template = PLAN_TEMPLATES.find((p) => p.id === planId);

  return {
    planName: template?.name ?? "",
    planFormal: template?.formalName ?? "",
    why: recommendPlan(direction).rationale ?? "",
    stageNumber: here + 1,
    stageCount: stages.length,
    stageTitle: stages[here]?.title ?? "",
    firstStageTitle: stages[0]?.title ?? "",
    move: first
      ? {
          title: first.title,
          why: first.whyLine,
          effort: first.effortText,
          href: moveHref(first, links),
        }
      : null,
  };
}
