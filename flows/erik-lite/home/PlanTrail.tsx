"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/primitives/Icon";
import { liteHref } from "@/flows/erik-lite/href";
import { usePlanMoves } from "@/flows/erik-lite/plan/planStart";
import { fullDate, lastTouched } from "@/lib/loop";
import { useLiteLoop } from "@/flows/erik-lite/records";
import { useRoadmapChoices } from "@/lib/plan-store";
import { currentStageIndex } from "@/lib/rings";
import { PLAN_TEMPLATES } from "@/mock/onboarding";
import { roadmapFor } from "@/mock/plan";
import { ACTIONS } from "@/mock/plan-stub";
import { liteStep } from "@/flows/erik-lite/moves";
import { useTodaysMove } from "./today-store";
import { cameOf, outcomesFor, type TrailOutcome } from "./trail";
import { trailActions, useTrailAnswers } from "./trail-store";

/**
 * ExecEngine Lite, Home's Your plan: the trail (option A, Kate 2 Dec). No horizons and nothing
 * ahead: the moves she has done, each with what came of it, then today's move (the one Today's
 * Task shows). The next stop stays blank until she says how today went; her answer picks the next
 * move, always one in line with her plan.
 */
const COPY = {
  heading: "Your plan",
  plan: (name: string, part: string) => [name, part].filter(Boolean).join(" · "),
  done: (on: string) => `${on} · Done`,
  today: "Today",
  ask: "How did it go?",
  answers: "How today’s move went",
  next: "Next",
  nextBlank: "Next: set by how today goes.",
  change: "Change my answer",
  nothingDone: "Your first move is today.",
  nothingToday: "Nothing on your plan for today.",
  announce: (title: string) => `Your next move: ${title}`,
  open: "See your Plan",
};

const PLAN = liteHref("plan", "concept-3");
const NEXT_ID = "plan-trail-next";

/** "Oct 8" from a Loop date. */
const short = (date: string) => fullDate(date).split(", ")[1] ?? date;

function nextTitle(outcome: TrailOutcome): string {
  if ("title" in outcome.next) return outcome.next.title;
  const id = outcome.next.id;
  return liteStep(ACTIONS.find((a) => a.id === id))?.title ?? id;
}

export function PlanTrail() {
  const loop = useLiteLoop();
  const choices = useRoadmapChoices(loop.id);
  const planId = choices?.planId ?? loop.account.plan.id;
  const stages = roadmapFor(planId);
  const here = Math.min(currentStageIndex(loop.records, stages.length, ACTIONS, loop.tasks), Math.max(0, stages.length - 1));
  const template = PLAN_TEMPLATES.find((p) => p.id === planId);

  // What she has done, oldest first, each on the day it was done.
  const done = usePlanMoves()
    .filter((m) => m.done)
    .map(({ step }) => {
      const record = step.artifactId ? loop.records.find((r) => r.id === step.artifactId) : undefined;
      return { step, on: record ? lastTouched(record) : (loop.tasks?.[step.id]?.doneOn ?? "") };
    })
    .sort((a, b) => a.on.localeCompare(b.on));

  const { task, offered } = useTodaysMove();
  const after = offered.find((s) => s.id !== task?.id);
  const outcomes = task ? outcomesFor(task, after) : [];
  const answers = useTrailAnswers();
  const picked = task && answers[task.id] !== undefined ? outcomes[answers[task.id]] : undefined;
  const [asking, setAsking] = useState(false);
  const [announce, setAnnounce] = useState("");

  function answer(index: number) {
    if (!task) return;
    trailActions.answer(task.id, index);
    setAsking(false);
    setAnnounce(COPY.announce(nextTitle(outcomes[index])));
    window.setTimeout(() => document.getElementById(NEXT_ID)?.focus(), 0);
  }

  function change() {
    if (!task) return;
    trailActions.clear(task.id);
    setAsking(true);
    setAnnounce("");
    window.setTimeout(() => document.querySelector<HTMLElement>(".lite-trail__answers button")?.focus(), 0);
  }

  return (
    <section className="map-home__section lite-trail" aria-labelledby="plan-heading">
      <div className="map-home__head">
        <h2 className="map-home__heading" id="plan-heading">
          {COPY.heading}
        </h2>
        {template ? <p className="map-home__stage">{COPY.plan(template.name, stages[here]?.title ?? "")}</p> : null}
      </div>
      <div className="card lite-trail__card">
        <ol className="lite-trail__list">
          {done.length ? (
            done.map(({ step, on }) => (
              <li key={step.id} className="lite-trail__stop is-done">
                <span className="lite-trail__mark" aria-hidden="true">
                  <Icon name="check" size={14} />
                </span>
                <div className="lite-trail__body">
                  <p className="lite-trail__kicker">{on ? COPY.done(short(on)) : "Done"}</p>
                  <h3 className="lite-trail__title">{step.title}</h3>
                  <p className="lite-trail__came">
                    <Icon name="arrow-right" size={14} />
                    {cameOf(step)}
                  </p>
                </div>
              </li>
            ))
          ) : (
            <li className="lite-trail__stop is-done is-empty">
              <span className="lite-trail__mark" aria-hidden="true" />
              <div className="lite-trail__body">
                <p className="lite-trail__why">{COPY.nothingDone}</p>
              </div>
            </li>
          )}
          <li className="lite-trail__stop is-today">
            <span className="lite-trail__mark" aria-hidden="true" />
            <div className="lite-trail__body">
              <p className="lite-trail__kicker">{COPY.today}</p>
              {task ? (
                <>
                  <h3 className="lite-trail__title">{task.homeTitle ?? task.title}</h3>
                  <p className="lite-trail__why">{task.whyLine}</p>
                  {picked ? (
                    <p className="lite-trail__came">
                      <Icon name="arrow-right" size={14} />
                      {picked.answer}.
                    </p>
                  ) : asking ? (
                    <fieldset className="lite-trail__ask">
                      <legend className="lite-trail__question">{COPY.ask}</legend>
                      <div className="lite-trail__answers">
                        {outcomes.map((o, i) => (
                          <button key={o.answer} type="button" className="lite-trail__answer" style={{ ["--i" as string]: i }} onClick={() => answer(i)}>
                            {o.answer}
                          </button>
                        ))}
                      </div>
                    </fieldset>
                  ) : (
                    <button
                      type="button"
                      className="link link--standalone lite-trail__open-ask"
                      onClick={() => {
                        setAsking(true);
                        window.setTimeout(() => document.querySelector<HTMLElement>(".lite-trail__answers button")?.focus(), 0);
                      }}
                    >
                      {COPY.ask}
                    </button>
                  )}
                </>
              ) : (
                <p className="lite-trail__why">{COPY.nothingToday}</p>
              )}
            </div>
          </li>
          {task ? (
            <li className={`lite-trail__stop is-next${picked ? " is-set" : ""}`}>
              <span className="lite-trail__mark" aria-hidden="true" />
              <div className="lite-trail__body">
                {picked ? (
                  <div className="lite-trail__arrive" key={nextTitle(picked)}>
                    <p className="lite-trail__kicker">{COPY.next}</p>
                    <h3 className="lite-trail__title" id={NEXT_ID} tabIndex={-1}>
                      {nextTitle(picked)}
                    </h3>
                    <p className="lite-trail__why">{picked.why}</p>
                    <button type="button" className="link lite-trail__change" onClick={change}>
                      {COPY.change}
                    </button>
                  </div>
                ) : (
                  <p className="lite-trail__blank">{COPY.nextBlank}</p>
                )}
              </div>
            </li>
          ) : null}
        </ol>
      </div>
      <Link href={PLAN} className="link link--standalone lite-trail__plan">
        {COPY.open}
      </Link>
      <p className="u-visually-hidden" aria-live="polite">
        {announce}
      </p>
    </section>
  );
}
