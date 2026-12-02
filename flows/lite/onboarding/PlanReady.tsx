"use client";

import type { ComponentProps } from "react";
import { GuidePage } from "@/components/onboarding/GuidePage";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { usePlanStart } from "@/flows/lite/plan/planStart";

/**
 * ExecEngine Lite: the last page of onboarding, after Get started (Kate, 2 Dec). It says what her
 * plan is and where she is on it, built from her north star, and her first move. One button, Work
 * on this move, and her home page as a text link under it.
 */
const COPY = {
  kicker: "Your plan",
  title: (name: string) => `Your plan: ${name}`,
  lede: (formal: string, why: string) => [formal ? `${formal}.` : "", why].filter(Boolean).join(" "),
  from: "Built from your north star",
  stage: (n: number, of: number, title: string) => `Stage ${n} of ${of}: ${title}`,
  moveLabel: "Your first move",
  weekly: "At the end of each week, ExecEngine talks through what went well and what didn’t, and adjusts your plan.",
  work: "Work on this move",
  home: "Go to my home page",
};

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId">;

export function PlanReady({
  frame,
  statement,
  direction,
  onWork,
  onHome,
}: {
  frame: Frame;
  statement: string;
  direction: string;
  /** Where working on the first move starts: its tool, or the Plan when it has none. */
  onWork: (href: string | null) => void;
  onHome: () => void;
}) {
  const plan = usePlanStart(direction);
  const { move } = plan;
  return (
    <GuidePage
      {...frame}
      navy
      className="plan-ready"
      kicker={COPY.kicker}
      title={COPY.title(plan.planName)}
      lede={COPY.lede(plan.planFormal, plan.why)}
      foot={
        <>
          <Button variant="primary" fullWidth onClick={() => onWork(move?.href ?? null)}>
            {COPY.work}
          </Button>
          <button type="button" className="link guide__home-link" onClick={onHome}>
            {COPY.home}
          </button>
        </>
      }
    >
      {statement ? (
        <figure className="plan-ready__star">
          <figcaption className="plan-ready__label">{COPY.from}</figcaption>
          <blockquote className="plan-ready__statement">
            <p>{statement}</p>
          </blockquote>
        </figure>
      ) : null}
      {move ? (
        <section className="card plan-ready__move" aria-labelledby="plan-ready-move">
          <h2 className="plan-ready__move-label" id="plan-ready-move">
            {COPY.moveLabel}
          </h2>
          <p className="plan-ready__stage">{COPY.stage(plan.stageNumber, plan.stageCount, plan.stageTitle)}</p>
          <p className="plan-ready__move-title">{move.title}</p>
          <p className="plan-ready__line">{move.why}</p>
          <p className="plan-ready__effort">
            <Icon name="clock" size={16} />
            {move.effort}
          </p>
        </section>
      ) : null}
      <p className="plan-ready__weekly">{COPY.weekly}</p>
    </GuidePage>
  );
}
