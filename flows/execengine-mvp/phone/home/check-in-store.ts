import { useSyncExternalStore } from "react";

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
}

/** Her answers to the four, as her check-ins left them: none on Day 1, before her first one. */
export const SAMPLE_ANSWERS: Record<string, string> = {
  obstacle: "I’m well known inside the company, but almost no one outside it knows my work on campaign measurement.",
  success: "Promoted to VP, Campaigns, with two conference talks and a regular byline in the trade press.",
  growth: "Speak at more industry events, post on LinkedIn every week, and build relationships with AdTech leaders.",
  impact: "I lead a team of 22 across three regions and rebuilt how we measure campaigns, cutting wasted spend by 18%.",
};

/** Her answers as they stand on a day: from Day 3 on she has been through her first check-in, so
 *  the samples stand in for anything this browser hasn't kept. */
export const answersOn = (day: number, record: CheckInRecord): Record<string, string> => ({
  ...(day === 1 ? {} : SAMPLE_ANSWERS),
  ...record.answers,
});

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
