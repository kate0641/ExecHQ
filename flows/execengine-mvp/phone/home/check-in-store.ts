import { useSyncExternalStore } from "react";
import { PRESENCE_PROFILE as P } from "@/mock/desktop";

/**
 * Erik Lite's weekly check-in, as the system keeps it: her answers to the four
 * questions, how she rated her career and ExecEngine, the best thing she did that week, and anything she said. In
 * the product it guides her next week of moves; here it is kept in this browser, so the check-in
 * on Day 7 can go back over what she said on Day 1.
 */
const KEY = "exechq-execengine-mvp-check-in";

export type Rating = "Good" | "Indifferent" | "Bad";

export interface CheckInRecord {
  /** Her answers to the four questions, by id, in her words. A skipped one is left out. */
  answers: Record<string, string>;
  /** Her latest ratings, by question. */
  ratings: Record<string, Rating>;
  /** Her first rating of each, kept beside the latest so her organization's totals can compare
   *  how the cohort felt when they started with how they feel now. Never replaced. */
  firstRatings?: Record<string, Rating>;
  feedback?: string;
  /** The best thing she did this week, as she said it at her last check-in. */
  win?: string;
  /** The days she finished a check-in on (1, 7, …). */
  doneDays: number[];
  /** A check-in she closed part way: the day, the step she was on, and what she had said. Her
   *  answers to the four are kept with the rest at once; this picks it up where she left. */
  partial?: { day: number; at: number; ratings: Record<string, Rating>; feedback?: string; win?: string };
}

/** One set of answers: Presence's box for each of the check-in's four questions. What she says
 *  in one is what the other shows. */
export const BOX_FOR = { obstacle: "obstacles", success: "success", growth: "goals", impact: "impact" } as const;
export type AnswerBox = (typeof BOX_FOR)[keyof typeof BOX_FOR];
export type AnswerQuestion = keyof typeof BOX_FOR;
export const questionFor = (box: string): AnswerQuestion | undefined =>
  (Object.keys(BOX_FOR) as AnswerQuestion[]).find((q) => BOX_FOR[q] === box);

/** The sample's answers: Presence's sample boxes, one line each. */
export const SAMPLE_ANSWERS: Record<string, string> = Object.fromEntries(
  (Object.keys(BOX_FOR) as AnswerQuestion[]).map((q) => [q, P[BOX_FOR[q]].items.join("\n")])
);

/** Her answers as they stand on a day, for the check-in to go back over: what she has said, in a
 *  check-in or on Presence, over her boxes from onboarding (`boxes`), or else the sample's from
 *  Day 3 on. Lines read as one, split by semicolons. */
export const answersOn = (day: number, record: CheckInRecord, boxes?: Partial<Record<AnswerBox, string[]>>): Record<string, string> => {
  const fromBoxes = boxes
    ? Object.fromEntries((Object.keys(BOX_FOR) as AnswerQuestion[]).flatMap((q) => (boxes[BOX_FOR[q]]?.length ? [[q, boxes[BOX_FOR[q]]!.join("\n")]] : [])))
    : day === 1
      ? {}
      : SAMPLE_ANSWERS;
  const all: Record<string, string> = { ...fromBoxes, ...record.answers };
  return Object.fromEntries(Object.entries(all).map(([q, text]) => [q, text.split("\n").filter(Boolean).join("; ")]));
};

/** What she has said in a check-in or on Presence, as Presence's boxes, a line an item. */
export const boxAnswers = (record: CheckInRecord): Partial<Record<AnswerBox, string[]>> =>
  Object.fromEntries(
    (Object.keys(BOX_FOR) as AnswerQuestion[]).flatMap((q) =>
      record.answers[q] ? [[BOX_FOR[q], record.answers[q].split("\n").map((l) => l.trim()).filter(Boolean)]] : []
    )
  );

const EMPTY: CheckInRecord = { answers: {}, ratings: {}, doneDays: [] };

const listeners = new Set<() => void>();
let cached: CheckInRecord | null = null;
let raw = "";

function read(): CheckInRecord {
  if (cached) return cached;
  try {
    raw = window.localStorage.getItem(KEY) ?? "";
    cached = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<CheckInRecord>) } : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

/** A finished check-in: what she answered now goes over what she said before. */
export function saveCheckIn(day: number, update: Omit<CheckInRecord, "doneDays" | "firstRatings">) {
  const was = read();
  cached = {
    answers: { ...was.answers, ...update.answers },
    ratings: { ...was.ratings, ...update.ratings },
    firstRatings: { ...update.ratings, ...was.firstRatings },
    feedback: update.feedback ?? was.feedback,
    win: update.win ?? was.win,
    doneDays: was.doneDays.includes(day) ? was.doneDays : [...was.doneDays, day],
  };
  keep();
}

/** A check-in closed part way: her answers so far are kept, and where she was. */
export function savePartial(day: number, at: number, update: Omit<CheckInRecord, "doneDays" | "firstRatings" | "partial">) {
  const was = read();
  cached = {
    ...was,
    answers: { ...was.answers, ...update.answers },
    partial: { day, at, ratings: update.ratings, feedback: update.feedback, win: update.win },
  };
  keep();
}

function keep() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** What she told onboarding's go deeper: her first check-in brings it back to check. Starts the
 *  record afresh, as onboarding is where she starts. */
export function seedCheckIn(answers: Record<string, string>) {
  cached = { ...EMPTY, answers };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    // As below.
  }
  for (const listener of listeners) listener();
}

/** One answer, changed or added from Presence & Signal Data; empty takes it out. */
export function saveAnswer(id: string, text: string) {
  const was = read();
  const answers = { ...was.answers };
  if (text.trim()) answers[id] = text.trim();
  else delete answers[id];
  cached = { ...was, answers };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(cached));
  } catch {
    // As below.
  }
  for (const listener of listeners) listener();
}

/** Back to before any check-in, for review. */
export function resetCheckIns() {
  cached = EMPTY;
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // As above.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useCheckIns(): CheckInRecord {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
