"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/primitives/Icon";
import { askConcierge } from "@/flows/navigation/concept-1/ConciergeConcept";
import { liteHref } from "@/flows/erik-lite/href";
import { moveHref } from "@/flows/erik-lite/plan/planStart";
import { loopActions } from "@/lib/loop-store";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { todayActions, useTodaysMove } from "./today-store";

/**
 * ExecEngine Lite, Home's Today: Today's Task (Eric, 2 Dec; option A, made smaller, Kate 2 Dec). One move
 * from her plan in a navy card, why this and why now as one line, and Go deeper as a spark at the top
 * right to talk it through with the advisor. Get new and Save for later are icons beside Get started. Get started opens its tool (or
 * the Plan, when it has none); Get new passes it over for the next move; Save for later puts it in
 * a short list under the card, where she can bring it back.
 */
const COPY = {
  eyebrow: "Today’s task",
  deeper: "Go deeper",
  deeperName: (title: string) => `Go deeper on ${title}`,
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
  const { task, offered, fresh, saved } = useTodaysMove();
  const [announce, setAnnounce] = useState("");
  // Bumped on every swap, so the card plays its arrival again.
  const [turn, setTurn] = useState(0);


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
          <div className="feature-card__head feature-card__head--inverse lite-task__head">
            <div className="lite-task__top">
              <p className="feature-card__eyebrow">{COPY.eyebrow}</p>
              <button
                type="button"
                className="lite-task__icon lite-task__deeper"
                onClick={() => askConcierge(COPY.deeperAsk, { kind: "step-question", stepId: task.id, q: "why" })}
              >
                <Icon name="spark" size={20} />
                <span className="lite-task__tip" aria-hidden="true">
                  {COPY.deeper}
                </span>
                <span className="u-visually-hidden">{COPY.deeperName(title)}</span>
              </button>
            </div>
            <h3 className="feature-card__title" id="today-task-title" tabIndex={-1}>
              {title}
            </h3>
            {/* Why this and why now, as one line. */}
            <p className="lite-task__why">{[task.whyThis, task.whyNow].filter(Boolean).join(" ")}</p>
            <div className="lite-task__actions">
              <button type="button" className="lite-task__icon" onClick={getNew} disabled={offered.length < 2}>
                <Icon name="refresh" size={18} />
                <span className="lite-task__tip" aria-hidden="true">
                  {COPY.next}
                </span>
                <span className="u-visually-hidden">{COPY.next}</span>
              </button>
              <button type="button" className="lite-task__icon" onClick={saveForLater}>
                <Icon name="bookmark" size={18} />
                <span className="lite-task__tip" aria-hidden="true">
                  {COPY.later}
                </span>
                <span className="u-visually-hidden">{COPY.later}</span>
              </button>
              <Link href={href} className="btn btn--primary btn--md lite-task__start" onClick={() => loopActions.startAction(task.id)}>
                {COPY.start}
                <Icon name="chevron" size={16} />
              </Link>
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
