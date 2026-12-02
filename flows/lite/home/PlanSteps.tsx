"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/primitives/Icon";
import { LiteAgent, type AgentTopic } from "@/flows/lite/LiteAgent";
import { liteHref } from "@/flows/lite/href";
import { fullDate } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { useRoadmapChoices } from "@/lib/plan-store";
import { currentStageIndex, isDone } from "@/lib/rings";
import { roadmapWindows, type StageWindow } from "@/lib/roadmap-dates";
import { PLAN_TEMPLATES } from "@/mock/onboarding";
import { roadmapFor, type RoadmapStep } from "@/mock/plan";
import { ACTIONS } from "@/mock/plan-stub";
import { SNAPSHOTS } from "@/mock/snapshots";

/**
 * ExecEngine Lite, Home's Your Plan (Eric, 2 Dec): the plan as its steps, not its tasks. The step
 * she is on is open, the steps ahead are folded, and each has a ring that fills as its moves are
 * done, so the ring is where she sees her progress. It replaces the horizon rings. Go deeper opens
 * the advisor on the step.
 */
const COPY = {
  heading: "Your plan",
  plan: (name: string, formal: string) => [name, formal].filter(Boolean).join(" · "),
  step: (n: number) => `Step ${n}`,
  status: {
    done: "Done",
    current: "You’re here",
    recommended: "Up next",
    later: "Ahead",
  } as Record<StageWindow["status"], string>,
  /** Dates still ahead of today in the sample data are left out rather than said in the past tense. */
  when: (w: StageWindow, today: string) =>
    w.status === "done"
      ? w.end <= today
        ? `Finished ${short(w.end)}`
        : "Finished"
      : w.status === "current"
        ? w.start <= today
          ? `Since ${short(w.start)} · about ${w.weeks} weeks`
          : `About ${w.weeks} weeks`
        : `From about ${short(w.start)}`,
  pastPace: "Taking longer than suggested, which is fine.",
  progress: (done: number, total: number) => (total ? `${done} of ${total} ${total === 1 ? "move" : "moves"} done` : "Moves arrive when you get here"),
  ringName: (pct: number) => `${pct}% done`,
  doneWhen: "You’ll know it’s done when",
  youllHave: "By the end you’ll have",
  deeper: "Go deeper",
  open: "Open your plan",
  show: (title: string) => `Show step: ${title}`,
};

const PLAN = liteHref("plan", "concept-3");

/** "Oct 5" from "Mon, Oct 5, 2026". */
function short(date: string): string {
  return fullDate(date).split(", ")[1] ?? date;
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** The advisor on one step: why it is where it is, what done looks like, and what comes after. */
function topicFor(stage: RoadmapStep, index: number, all: RoadmapStep[], window: StageWindow): AgentTopic {
  const next = all[index + 1];
  const before = all[index - 1];
  return {
    label: `ExecEngine: step ${index + 1}`,
    opening: [
      window.status === "current"
        ? `You’re on step ${index + 1} of ${all.length}: ${stage.title}.`
        : `Step ${index + 1} of ${all.length} is ${stage.title}.`,
      "What would you like to know about it?",
    ],
    replies: [
      {
        label: "Why is this step here?",
        answer: [
          before
            ? `It builds on ${before.title}: what you have from that step is what this one puts to work.`
            : "It comes first because everything after it leans on it.",
          `By the end you’ll have ${stage.outcomes.map(lower).join(", and ")}.`,
        ],
      },
      {
        label: "What does done look like?",
        answer: [stage.milestone, "When that happens, tell ExecEngine, and your plan moves on."],
      },
      {
        label: "What comes after it?",
        answer: next
          ? [`Then ${next.title}.`, `That step gives you ${next.outcomes.map(lower).join(", and ")}.`]
          : ["This is the last step. Once it’s done, ExecEngine plans the next stretch with you, based on what worked."],
      },
    ],
    typed: [
      "Good question. In the full product ExecEngine answers in its own words, from your plan and what you’ve done.",
      "For now, try one of the questions below.",
    ],
  };
}

/** A ring that fills as a step's moves are done. Drawn for the eye; the words say the same. */
function StepRing({ pct, done }: { pct: number; done: boolean }) {
  return (
    <span className={`lite-steps__ring${done ? " is-done" : ""}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" focusable="false">
        <circle className="lite-steps__track" cx="24" cy="24" r="20" pathLength={100} />
        {pct > 0 ? (
          <circle className="lite-steps__fill" cx="24" cy="24" r="20" pathLength={100} strokeDasharray={`${pct} 100`} />
        ) : null}
      </svg>
      <span className="lite-steps__pct">{done ? <Icon name="check" size={16} /> : `${pct}%`}</span>
    </span>
  );
}

export function PlanSteps() {
  const loop = useLoop();
  const choices = useRoadmapChoices(loop.id);
  const planId = choices?.planId ?? loop.account.plan.id;
  // Every move the step holds that she hasn't turned down: the ones on her plan and the ones
  // ExecEngine has suggested for it. The ring fills as they are done.
  const moves = ACTIONS.filter((a) => a.status !== "declined" && !loop.tasks?.[a.id]?.dropped).map((a) => ({
    stage: a.stage,
    done: isDone(a, loop.records, loop.tasks),
  }));
  const stages = roadmapFor(planId);
  const scenarioStart = SNAPSHOTS[loop.id];
  const windows = roadmapWindows({
    planId: loop.account.plan.id,
    startedOn: loop.account.plan.startedOn,
    choices,
    evidenceStage: currentStageIndex(loop.records, stages.length, ACTIONS, loop.tasks),
    startStage: scenarioStart ? currentStageIndex(scenarioStart.records, stages.length, ACTIONS, scenarioStart.tasks) : undefined,
    today: loop.today,
  });
  const template = PLAN_TEMPLATES.find((p) => p.id === planId);
  const current = windows.find((w) => w.status === "current")?.index ?? 0;
  // The step she is on starts open; she can open or fold any of them.
  const [opened, setOpened] = useState<number[] | null>(null);
  const isOpen = (i: number) => (opened ? opened.includes(i) : i === current);
  const toggle = (i: number) => {
    const now = opened ?? [current];
    setOpened(now.includes(i) ? now.filter((x) => x !== i) : [...now, i]);
  };
  const [asking, setAsking] = useState<number | null>(null);

  return (
    <section className="map-home__section lite-steps" aria-labelledby="plan-heading">
      <div className="map-home__head">
        <h2 className="map-home__heading" id="plan-heading">
          {COPY.heading}
        </h2>
        {template ? <p className="map-home__stage">{COPY.plan(template.name, template.formalName ?? "")}</p> : null}
      </div>
      <ol className="lite-steps__list">
        {windows.map((w) => {
          const stage = stages[w.index];
          const mine = moves.filter((m) => m.stage === w.index);
          const doneCount = mine.filter((m) => m.done).length;
          const finished = w.status === "done";
          const pct = finished ? 100 : mine.length ? Math.round((doneCount / mine.length) * 100) : 0;
          const open = isOpen(w.index);
          const panel = `lite-step-${w.index}`;
          return (
            <li key={w.index} className={`lite-steps__item is-${w.status}${open ? " is-open" : ""}`}>
              <button
                type="button"
                className="lite-steps__toggle"
                aria-expanded={open}
                aria-controls={panel}
                onClick={() => toggle(w.index)}
              >
                <StepRing pct={pct} done={finished} />
                <span className="lite-steps__summary">
                  <span className="lite-steps__kicker">
                    {COPY.step(w.index + 1)} · {COPY.status[w.status]}
                  </span>
                  <span className="lite-steps__title">{stage.title}</span>
                  <span className="lite-steps__meta">
                    {finished ? COPY.when(w, loop.today) : COPY.progress(doneCount, mine.length)}
                    <span className="u-visually-hidden">, {COPY.ringName(pct)}</span>
                  </span>
                </span>
                <Icon name="chevron" size={16} className="lite-steps__chevron" />
              </button>
              <div className="lite-steps__panel" id={panel} hidden={!open}>
                {finished ? null : <p className="lite-steps__when">{COPY.when(w, loop.today)}</p>}
                {w.status === "current" && w.pastPace ? <p className="lite-steps__when">{COPY.pastPace}</p> : null}
                <div className="lite-steps__block">
                  <h3 className="lite-steps__label">{COPY.youllHave}</h3>
                  <ul className="lite-steps__outcomes">
                    {stage.outcomes.map((o) => (
                      <li key={o}>{o}</li>
                    ))}
                  </ul>
                </div>
                {stage.milestone ? (
                  <div className="lite-steps__block">
                    <h3 className="lite-steps__label">{COPY.doneWhen}</h3>
                    <p className="lite-steps__text">{stage.milestone}</p>
                  </div>
                ) : null}
                <div className="lite-steps__links">
                  <button type="button" className="link link--standalone lite-steps__deeper" onClick={() => setAsking(w.index)}>
                    <Icon name="message" size={16} />
                    {COPY.deeper}
                  </button>
                  {w.status === "current" ? (
                    <Link href={PLAN} className="link link--standalone">
                      {COPY.open}
                    </Link>
                  ) : null}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      {asking !== null ? (
        <LiteAgent
          key={asking}
          open
          topic={topicFor(stages[asking], asking, stages, windows[asking])}
          onClose={() => setAsking(null)}
        />
      ) : null}
    </section>
  );
}
