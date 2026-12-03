"use client";

import type { ComponentProps } from "react";
import { GuidePage } from "@/components/onboarding/GuidePage";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { liteHref } from "@/flows/erik-lite/href";
import { usePlanStart } from "@/flows/erik-lite/plan/planStart";
import { flowFor, usePlaybook } from "@/lib/playbook-store";

/**
 * ExecEngine Lite: the last page of onboarding, after Get started. It says what her
 * plan is and where she is on it, built from her north star, and her first move. Every plan starts
 * with the same first move, her first positioning statement, with why this and why
 * now. One button, Let's Do This!, opens the Positioning Builder; "Let me look around first" goes to
 * her home page. The weekly look back is introduced as an insight card, not a line of copy.
 */
const COUNT = ["", "one", "two", "three", "four", "five", "six"];

/** The plan arrives with some fanfare: its name is the title, and ExecEngine says what it has made. */
const COPY = {
  kicker: "Your plan is ready",
  title: (name: string) => name,
  lede: (stages: number, why: string) =>
    [
      `Congrats! I’ve built you a ${COUNT[stages] ?? stages}-stage plan.`,
      why,
      "Each day I’ll have a task and an insight to help you level up. Let’s keep the momentum going.",
    ]
      .filter(Boolean)
      .join(" "),
  from: "Built from your north star",
  stage: (n: number, of: number, title: string) => `Stage ${n} of ${of}: ${title}`,
  moveLabel: "Your first move",
  /** Every plan's first move. */
  move: {
    title: "Create your first Positioning Statement",
    whyThisLabel: "Why this",
    whyThis:
      "How you talk about yourself matters. Think of this as the elevator pitch of you, one you can tailor for different uses and audiences.",
    whyNowLabel: "Why now",
    whyNow:
      "This is the beginning. Everything in your plan stems from your north star, and from how you speak about your position and your change to the world.",
  },
  weekly: {
    eyebrow: "Your weekly check-in",
    title: "Each week, ExecEngine looks back with you",
    body: "At the end of each week, ExecEngine talks through what went well and what didn’t, and adjusts your plan.",
  },
  work: "Let’s Do This!",
  home: "Let me look around first",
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
  const playbook = usePlaybook();
  // The first move opens the Positioning Builder on a new statement.
  const builder = `${liteHref("playbook-flow", flowFor(playbook))}?tool=positioning`;
  return (
    <GuidePage
      {...frame}
      navy
      className="plan-ready"
      kicker={
        <span className="plan-ready__kicker">
          <span className="plan-ready__spark" aria-hidden="true">
            <Icon name="spark" size={16} />
          </span>
          {COPY.kicker}
        </span>
      }
      title={COPY.title(plan.planName)}
      lede={COPY.lede(plan.stageCount, plan.why)}
      foot={
        <>
          <Button variant="primary" fullWidth onClick={() => onWork(builder)}>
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
      <section className="card plan-ready__move" aria-labelledby="plan-ready-move">
        <h2 className="plan-ready__move-label" id="plan-ready-move">
          {COPY.moveLabel}
        </h2>
        <p className="plan-ready__stage">{COPY.stage(1, plan.stageCount, plan.firstStageTitle)}</p>
        <p className="plan-ready__move-title">{COPY.move.title}</p>
        <dl className="plan-ready__whys">
          <div>
            <dt>{COPY.move.whyThisLabel}</dt>
            <dd>{COPY.move.whyThis}</dd>
          </div>
          <div>
            <dt>{COPY.move.whyNowLabel}</dt>
            <dd>{COPY.move.whyNow}</dd>
          </div>
        </dl>
      </section>
      <section className="card lite-insight plan-ready__weekly" aria-labelledby="plan-ready-weekly">
        <p className="lite-insight__eyebrow">
          <Icon name="calendar" size={16} />
          {COPY.weekly.eyebrow}
        </p>
        <h2 className="lite-insight__title" id="plan-ready-weekly">
          {COPY.weekly.title}
        </h2>
        <p className="lite-insight__tie">{COPY.weekly.body}</p>
      </section>
    </GuidePage>
  );
}
