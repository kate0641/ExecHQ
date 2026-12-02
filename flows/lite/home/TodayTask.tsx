"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { askConcierge } from "@/flows/navigation/concept-1/ConciergeConcept";
import { liteHref } from "@/flows/lite/href";
import { moveHref, useOpenMoves } from "@/flows/lite/plan/planStart";
import { loopActions } from "@/lib/loop-store";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { todayActions, useTodayChoices } from "./today-store";

/**
 * ExecEngine Lite, Home's Today: Today's Task (Eric, 2 Dec). One move from her plan, with why this
 * and why now, and Go deeper to talk it through with the advisor. Get started opens its tool (or
 * the Plan, when it has none); Get new passes it over for the next move; Save for later puts it in
 * a short list under the card, where she can bring it back.
 */
const COPY = {
  eyebrow: "Today’s task",
  whyThis: "Why this",
  whyNow: "Why now",
  deeper: "Go deeper",
  deeperAsk: "Tell me more about this",
  start: "Get started",
  next: "Get new",
  later: "Save for later",
  saved: (title: string) => `Saved for later: ${title}`,
  swapped: (title: string) => `Today’s task is now: ${title}`,
  back: (title: string) => `Back as today’s task: ${title}`,
  laterHeading: "Saved for later",
  bringBack: "Bring back",
  bringBackName: (title: string) => `Bring back ${title}`,
  none: "Everything on your plan is saved for later. Bring one back when you’re ready.",
  empty: "Nothing left on your plan for today.",
  plan: "See your plan",
};

const PLAN = liteHref("plan", "concept-3");

export function TodayTask() {
  const links = usePlaybookLinks();
  const open = useOpenMoves();
  const choices = useTodayChoices();
  const [announce, setAnnounce] = useState("");
  // Bumped on every swap, so the card plays its arrival again.
  const [turn, setTurn] = useState(0);

  const offered = open.filter((s) => !choices.later.includes(s.id));
  const fresh = offered.filter((s) => !choices.passed.includes(s.id));
  // A move she brought back comes first; then the first she hasn't passed over; when she has passed
  // them all, the round starts again.
  const task = offered.find((s) => s.id === choices.first) ?? fresh[0] ?? offered[0];
  const saved = choices.later.map((id) => open.find((s) => s.id === id)).filter((s): s is (typeof open)[number] => Boolean(s));

  function swap(nextTitle: string | undefined, line: (t: string) => string) {
    setTurn((n) => n + 1);
    setAnnounce(nextTitle ? line(nextTitle) : "");
    window.setTimeout(() => document.getElementById("today-task-title")?.focus(), 0);
  }

  function getNew() {
    if (!task) return;
    const left = fresh.filter((s) => s.id !== task.id);
    if (!left.length) todayActions.resetPassed();
    todayActions.pass(task.id);
    const next = left[0] ?? offered.find((s) => s.id !== task.id);
    swap(next?.homeTitle ?? next?.title, COPY.swapped);
  }

  function saveForLater() {
    if (!task) return;
    todayActions.save(task.id);
    setAnnounce(COPY.saved(task.homeTitle ?? task.title));
    setTurn((n) => n + 1);
  }

  const href = task ? (moveHref(task, links) ?? PLAN) : PLAN;
  const title = task ? (task.homeTitle ?? task.title) : "";

  return (
    <div className="lite-task">
      {task ? (
        <section className="feature-card lite-task__card" aria-labelledby="today-task-title" key={`${task.id}-${turn}`}>
          <div className="feature-card__head feature-card__head--inverse">
            <p className="feature-card__eyebrow">{COPY.eyebrow}</p>
            <h3 className="feature-card__title" id="today-task-title" tabIndex={-1}>
              {title}
            </h3>
            <p className="lite-task__effort">
              <Icon name="clock" size={16} />
              {task.effortText}
            </p>
          </div>
          <div className="feature-card__body">
            <dl className="feature-card__rows">
              <div className="feature-card__row">
                <dt className="feature-card__label">{COPY.whyThis}</dt>
                <dd className="feature-card__text">{task.whyThis}</dd>
              </div>
              <div className="feature-card__row">
                <dt className="feature-card__label">{COPY.whyNow}</dt>
                <dd className="feature-card__text">{task.whyNow}</dd>
              </div>
            </dl>
            <button
              type="button"
              className="link link--standalone lite-task__deeper"
              onClick={() => askConcierge(COPY.deeperAsk, { kind: "step-question", stepId: task.id, q: "why" })}
            >
              <Icon name="message" size={16} />
              {COPY.deeper}
            </button>
            <Link href={href} className="btn btn--primary btn--md btn--full" onClick={() => loopActions.startAction(task.id)}>
              {COPY.start}
              <Icon name="chevron" size={16} />
            </Link>
            <div className="lite-task__alt">
              <Button variant="secondary" onClick={getNew} disabled={offered.length < 2}>
                <Icon name="refresh" size={16} />
                {COPY.next}
              </Button>
              <Button variant="secondary" onClick={saveForLater}>
                <Icon name="bookmark" size={16} />
                {COPY.later}
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <section className="card lite-task__none" aria-label={COPY.eyebrow}>
          <p>{saved.length ? COPY.none : COPY.empty}</p>
          {saved.length ? null : (
            <Link href={PLAN} className="link link--standalone">
              {COPY.plan}
            </Link>
          )}
        </section>
      )}
      {saved.length ? (
        <section className="lite-task__later" aria-labelledby="today-later">
          <h3 className="lite-task__later-heading" id="today-later">
            {COPY.laterHeading}
          </h3>
          <ul className="lite-task__later-list">
            {saved.map((s) => {
              const t = s.homeTitle ?? s.title;
              return (
                <li key={s.id} className="lite-task__later-item">
                  <span>{t}</span>
                  <button
                    type="button"
                    className="link lite-task__bring"
                    aria-label={COPY.bringBackName(t)}
                    onClick={() => {
                      todayActions.bringBack(s.id);
                      swap(t, COPY.back);
                    }}
                  >
                    {COPY.bringBack}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
      <output className="u-visually-hidden">{announce}</output>
    </div>
  );
}
