import { initialPlanState, liveSteps } from "@/lib/action-steps";
import { useLoop } from "@/lib/loop-store";
import { useRoadmapChoices, planStepsKey, useSavedSteps } from "@/lib/plan-store";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { currentStageIndex, isDone as isActionDone } from "@/lib/rings";
import { PLAN_TEMPLATES, recommendPlan } from "@/mock/onboarding";
import { roadmapFor } from "@/mock/plan";
import { ACTIONS } from "@/mock/plan-stub";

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
  move: {
    title: string;
    why: string;
    effort: string;
    /** Where working on it starts, when it has a tool; otherwise it is answered on the Plan. */
    href: string | null;
  } | null;
}

/**
 * ExecEngine Lite: her plan, its stage and its first move, read the way Lite's Plan reads them
 * (flows/lite/plan/usePlanPage), so the last page of onboarding and the Plan agree.
 */
export function usePlanStart(direction: string): PlanStart {
  const loop = useLoop();
  const links = usePlaybookLinks();
  const choices = useRoadmapChoices(loop.id);
  const planId = choices?.planId ?? loop.account.plan.id;
  const savedSteps = useSavedSteps(planStepsKey(loop.id, choices));
  const switched = Boolean(choices?.history.length);

  const state = savedSteps?.state ?? (switched ? { ...initialPlanState(loop.today), shown: [], decisions: {} } : initialPlanState(loop.today));
  const first = liveSteps(state).find((s) => !isActionDone(s, loop.records, loop.tasks));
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
    move: first
      ? {
          title: first.title,
          why: first.whyLine,
          effort: first.effortText,
          href: links.hasDraft(first.id) || first.playbookTool || first.kind === "reading" ? links.forStep(first.id) : null,
        }
      : null,
  };
}
