"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { Icon } from "@/components/primitives/Icon";
import type { LoopView } from "@/lib/loop-store";
import { useCheckInCards } from "./check-in-cards";

/**
 * ExecEngine Lite's weekly check-in (Kate, 2 Dec): Stay on track leaves Home and becomes the one
 * weekly check-in, a modal that comes up over Home when it is due. It asks one question at a time:
 * how what she used went, then how ready she feels. Back and Next step through. In the prototype it
 * is due on every return but the first, so a reload asks again.
 */
const COPY = {
  label: "Your weekly check-in",
  kicker: "Weekly check-in",
  title: "A few quick questions",
  lede: "So your plan keeps up with how your week went.",
  close: "Close the check-in",
  back: "Back",
  next: "Next",
  done: "Done",
  count: (n: number, of: number) => `${n} of ${of}`,
  lineTitle: "Your weekly check-in",
  left: (n: number) => (n === 1 ? "1 question left" : `${n} questions left`),
  finish: "Finish",
};

const HEADING = "weekly-check-in-heading";
const LINE = "weekly-check-in-line";

type Status = "waiting" | "open" | "closed" | "done";

/**
 * The modal, and the line under Today's task that brings it back. Closed before she reaches the end,
 * the check-in waits on that line, picking up at the question she left; Done puts it away for the week.
 */
export function useWeeklyCheckIn(loop: LoopView): { line: ReactNode; modal: ReactNode } {
  const cards = useCheckInCards(loop, HEADING);
  const due = loop.homeState !== "first-return" && cards.length > 0;
  const [status, setStatus] = useState<Status>("waiting");
  const [step, setStep] = useState(0);

  // It comes up once Home has settled, not over the first paint.
  useEffect(() => {
    if (!due || status !== "waiting") return;
    const t = window.setTimeout(() => setStatus("open"), 700);
    return () => window.clearTimeout(t);
  }, [due, status]);

  const at = Math.max(0, Math.min(step, cards.length - 1));
  const last = at === cards.length - 1;
  const go = (to: number) => {
    setStep(to);
    window.setTimeout(() => document.getElementById(HEADING)?.focus({ preventScroll: true }), 0);
  };
  const close = () => setStatus("closed");
  const left = cards.length - at;

  const line =
    due && status === "closed" ? (
      <button type="button" className="lite-weekly-line" id={LINE} onClick={() => setStatus("open")}>
        <span className="lite-weekly-line__icon" aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        <span className="lite-weekly-line__text">
          <b>{COPY.lineTitle}</b>
          <span>{COPY.left(left)}</span>
        </span>
        <span className="lite-weekly-line__go">
          {COPY.finish}
          <Icon name="chevron" size={16} />
        </span>
      </button>
    ) : null;

  const modal = (
    <Sheet
      open={due && status === "open"}
      onClose={close}
      label={COPY.label}
      className="sheet--modal lite-weekly"
      returnFocusTo={() => document.getElementById(LINE) ?? document.getElementById("today-task-title")}
    >
      <button type="button" className="lite-modal__close" title={COPY.close} onClick={close}>
        <Icon name="close" size={20} />
        <span className="u-visually-hidden">{COPY.close}</span>
      </button>
      <p className="t-eyebrow lite-modal__kicker">{COPY.kicker}</p>
      <h2 className="lite-modal__title lite-weekly__title" id={HEADING} tabIndex={-1}>
        {COPY.title}
      </h2>
      <p className="lite-weekly__lede">{COPY.lede}</p>
      <div className="lite-weekly__card" key={cards[at]?.id}>
        {cards[at]?.node}
      </div>
      <div className="lite-weekly__foot">
        <p className="lite-weekly__count" aria-live="polite">
          {COPY.count(at + 1, cards.length)}
        </p>
        {at > 0 ? (
          <button type="button" className="btn btn--ghost btn--md" onClick={() => go(at - 1)}>
            {COPY.back}
          </button>
        ) : null}
        <button type="button" className="btn btn--primary btn--md" onClick={() => (last ? setStatus("done") : go(at + 1))}>
          {last ? COPY.done : COPY.next}
        </button>
      </div>
    </Sheet>
  );

  return { line, modal };
}
