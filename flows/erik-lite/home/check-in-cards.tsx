"use client";

import { useState } from "react";
import { ReadinessCheckIn } from "@/components/homepage/ReadinessCheckIn";
import type { CarouselItem } from "@/components/layout/CardCarousel";
import { CheckIn } from "@/components/loop/CheckIn";
import { OutcomeNext } from "@/components/loop/OutcomeNext";
import { useNextAfter } from "@/lib/use-next-after";
import { addDays, aheadPhrase, dueFollowUps, outcomeReadback, type LoopRecord } from "@/lib/loop";
import { loopActions, type LoopView } from "@/lib/loop-store";
import { CHECKIN_COPY as CK, HOME_COPY, READINESS_HISTORY } from "@/mock/homepage";
import { FOLLOW_UP_POLICY, OUTCOME_READBACK } from "@/mock/loop";
import { ACTIONS, HORIZONS } from "@/mock/plan-stub";
import { liteStep } from "@/flows/erik-lite/moves";

/**
 * ExecEngine Lite's weekly check-in (Kate, 2 Dec): what Stay on track held, now the cards of the one
 * weekly check-in, asked in a modal over Home (./WeeklyCheckIn). Each is a question waiting on her
 * word, in this order: a move with no draft she has said is done, what she has just answered,
 * follow-ups due, drafts ready, then how ready she feels. Drafts only waiting are left to her library.
 */

/** Moves focus to a heading once the card it names has replaced the last. */
function focusSoon(id: string) {
  setTimeout(() => document.getElementById(id)?.focus(), 0);
}

export function useCheckInCards(loop: LoopView, headingId: string): CarouselItem[] {
  const [readiness, setReadiness] = useState<{ answer?: number; later?: boolean }>({});
  /* What a Ready answer offers to bring forward: the first medium-term step
     not yet on her way. In the product it comes from her
     plan brief's "bring forward" rules. */
  const stretchStep = ACTIONS.find((a) => a.horizon === "medium" && !loop.tasks?.[a.id] && !loop.records.some((r) => r.id === a.artifactId));
  const due = dueFollowUps(loop.records, loop.today);
  const forAction = (recordId: string) => {
    const action = ACTIONS.find((a) => a.artifactId === recordId);
    const horizon = HORIZONS.find((h) => h.id === action?.horizon);
    return action && horizon ? { lead: HOME_COPY.forAction(horizon.label), title: liteStep(action).title } : undefined;
  };

  const readyRecords = loop.records.filter((r) => r.state === "ready");
  const answered =
    loop.homeState === "just-answered" && loop.justAnswered ? loop.records.find((r) => r.id === loop.justAnswered) : undefined;

  const outcome = answered?.outcome;
  const readback = answered
    ? !outcome || outcome.type === "no-response-yet"
      ? HOME_COPY.askAgain(
          answered.name,
          aheadPhrase(answered.checkBackOn ?? addDays(loop.today, FOLLOW_UP_POLICY.rescheduleDays[0]), loop.today)
        )
      : outcome.detail
        ? HOME_COPY.loggedDetail(outcome.detail)
        : HOME_COPY.loggedPlain(outcomeReadback(outcome.type, answered.kind))
    : undefined;

  /* An action with no draft that she has said is done, waiting on (or just
     given) what came of it. */
  const pendingTask = ACTIONS.find((a) => {
    const t = !a.artifactId ? loop.tasks?.[a.id] : undefined;
    return t && !t.dropped && (!t.outcome || t.outcome.on === loop.today);
  });
  const taskCheck = pendingTask ? loop.tasks![pendingTask.id] : undefined;
  const taskReadback = taskCheck?.outcome
    ? taskCheck.outcome.type === "no-response-yet"
      ? CK.taskNothingYet
      : taskCheck.outcome.detail
        ? HOME_COPY.loggedDetail(taskCheck.outcome.detail)
        : HOME_COPY.loggedPlain(OUTCOME_READBACK[taskCheck.outcome.type])
    : undefined;

  /* Once she has answered, the card gives her next step, whatever she said,
     by the rules the builder and the advisor share; she asks for nothing
     more, and a note is hers to add (13 Oct). */
  const answeredType = answered ? (answered.outcome?.type ?? "no-response-yet") : undefined;
  const nextForRecord = useNextAfter(answered && answeredType ? { record: answered, type: answeredType } : undefined);
  const nextForTask = useNextAfter(pendingTask && taskCheck?.outcome ? { taskId: pendingTask.id, type: taskCheck.outcome.type } : undefined);

  /* Each thing waiting on her word is a card, in this order: an action with
     no draft she has done, what she has just answered, follow-ups due,
     drafts ready, then drafts only waiting, which are quiet. */
  const cards: CarouselItem[] = [];
  if (pendingTask && taskCheck) {
    cards.push({
      id: `task-${pendingTask.id}`,
      node: (
        taskCheck.outcome && nextForTask ? (
          <OutcomeNext
            readback={nextForTask.readback}
            offers={nextForTask.offers}
            onNote={(detail) => loopActions.noteTask(pendingTask.id, detail)}
            noted={taskCheck.outcome.detail}
            headingId="check-in-task"
          />
        ) : (
          <CheckIn
            task={taskCheck}
            today={loop.today}
            about={liteStep(pendingTask).title}
            answered={Boolean(taskCheck.outcome)}
            readback={taskReadback}
            logged={Boolean(taskCheck.outcome && taskCheck.outcome.type !== "no-response-yet")}
            readbackLead={taskCheck.outcome?.detail ? HOME_COPY.loggedLead : undefined}
            onAnswer={(type) => {
              loopActions.answerTask(pendingTask.id, type);
              focusSoon("check-in-task");
            }}
            onNote={(detail) => loopActions.noteTask(pendingTask.id, detail)}
            headingId="check-in-task"
          />
        )
      ),
    });
  }
  const recordCard = (record: LoopRecord, isAnswered: boolean) => {
    const cardHeading = `check-in-${record.id}`;
    cards.push({
      id: record.id,
      node:
        isAnswered && nextForRecord ? (
          <OutcomeNext
            readback={nextForRecord.readback}
            offers={nextForRecord.offers}
            note={nextForRecord.note}
            onNote={answeredType === "no-longer-relevant" && record.kind !== "positioning" ? undefined : (detail) => loopActions.noteOutcome(record.id, detail)}
            noted={record.outcome?.detail}
            onNotNow={() => {
              loopActions.moveOn();
              focusSoon(headingId);
            }}
            headingId={cardHeading}
          />
        ) : (
        <CheckIn
          record={record}
          today={loop.today}
          about={forAction(record.id)?.title}
          answered={isAnswered}
          readback={isAnswered ? readback : undefined}
          logged={isAnswered && Boolean(outcome && outcome.type !== "no-response-yet")}
          readbackLead={isAnswered && outcome?.detail ? HOME_COPY.loggedLead : undefined}
          headingId={cardHeading}
          onUsed={() => {
            loopActions.markUsed(record.id);
            focusSoon(headingId);
          }}
          onAnswer={(type) => {
            loopActions.answer(record.id, { type });
            focusSoon(cardHeading);
          }}
          onNote={(detail) => loopActions.noteOutcome(record.id, detail)}
        />
        ),
    });
  };
  if (answered) recordCard(answered, true);
  due.filter((r) => r.id !== answered?.id).forEach((r) => recordCard(r, false));
  readyRecords.filter((r) => r.id !== answered?.id).forEach((r) => recordCard(r, false));
  cards.push({
    id: "readiness",
    node: (
      <ReadinessCheckIn
        toward={loop.account.towardVerb}
        stretch={liteStep(stretchStep)?.title}
        history={READINESS_HISTORY}
        answer={readiness.answer}
        later={readiness.later}
        onAnswer={(answer) => {
          setReadiness({ answer });
          focusSoon("readiness-check-in");
        }}
        onNotNow={() => {
          setReadiness({ later: true });
          focusSoon("readiness-check-in");
        }}
      />
    ),
  });
  return cards;
}
