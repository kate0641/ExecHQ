import { useSyncExternalStore } from "react";
import { useOpenMoves } from "@/flows/erik-lite/plan/planStart";
import type { ActionStep } from "@/mock/plan";

/**
 * ExecEngine Lite, Home's Today's Task: the moves she asked for a new one in place of (Get new)
 * and the moves she saved for later. Kept in this browser only, like the rest of the prototype.
 */
const STORAGE_KEY = "exechq-erik-lite-today";

export interface TodayChoices {
  /** Passed over with Get new; they come round again once every move has been. */
  passed: string[];
  /** Set aside with Save for later, newest last, until she brings one back. */
  later: string[];
  /** Brought back from later: today's task again, ahead of the rest. */
  first: string | null;
}

const EMPTY: TodayChoices = { passed: [], later: [], first: null };
const listeners = new Set<() => void>();
let cache: { raw: string; value: TodayChoices } = { raw: "", value: EMPTY };

function read(): TodayChoices {
  let raw = "";
  try {
    raw = window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    raw = "";
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = JSON.parse(raw) as Partial<TodayChoices>;
    value = {
      passed: Array.isArray(parsed.passed) ? parsed.passed.filter((id) => typeof id === "string") : [],
      later: Array.isArray(parsed.later) ? parsed.later.filter((id) => typeof id === "string") : [],
      first: typeof parsed.first === "string" ? parsed.first : null,
    };
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: TodayChoices) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage can be off; the choice then lasts as long as the page.
    cache = { raw: JSON.stringify(next), value: next };
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTodayChoices(): TodayChoices {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const todayActions = {
  /** Get new: this one is passed over for now. */
  pass(id: string) {
    const now = read();
    write({ ...now, passed: [...now.passed.filter((p) => p !== id), id], first: now.first === id ? null : now.first });
  },
  /** Every move has been passed over: start the round again. */
  resetPassed() {
    write({ ...read(), passed: [] });
  },
  /** Save for later. */
  save(id: string) {
    const now = read();
    write({
      passed: now.passed.filter((p) => p !== id),
      later: [...now.later.filter((l) => l !== id), id],
      first: now.first === id ? null : now.first,
    });
  },
  /** Brought back from later: it is today's task again. */
  bringBack(id: string) {
    const now = read();
    write({ passed: now.passed.filter((p) => p !== id), later: now.later.filter((l) => l !== id), first: id });
  },
};

/**
 * Today's move, as Today's Task shows it: one she brought back comes first; then the first she
 * hasn't passed over; when she has passed them all, the round starts again. Moves saved for later
 * are left out. The plan trail reads the same move.
 */
export function useTodaysMove(): { task: ActionStep | undefined; offered: ActionStep[]; fresh: ActionStep[]; saved: ActionStep[] } {
  const open = useOpenMoves();
  const choices = useTodayChoices();
  const offered = open.filter((s) => !choices.later.includes(s.id));
  const fresh = offered.filter((s) => !choices.passed.includes(s.id));
  const task = offered.find((s) => s.id === choices.first) ?? fresh[0] ?? offered[0];
  const saved = choices.later.map((id) => open.find((s) => s.id === id)).filter((s): s is ActionStep => Boolean(s));
  return { task, offered, fresh, saved };
}
