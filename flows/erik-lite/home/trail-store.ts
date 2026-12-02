import { useSyncExternalStore } from "react";

/**
 * ExecEngine Lite, Home's plan trail: how each of today's moves went, by move id, as the index of
 * the answer she picked. Kept in this browser only, like the rest of the prototype.
 */
const STORAGE_KEY = "exechq-erik-lite-trail";

export type TrailAnswers = Record<string, number>;

const EMPTY: TrailAnswers = {};
const listeners = new Set<() => void>();
let cache: { raw: string; value: TrailAnswers } = { raw: "", value: EMPTY };

function read(): TrailAnswers {
  let raw = "";
  try {
    raw = window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    raw = cache.raw;
  }
  if (raw === cache.raw) return cache.value;
  let value = EMPTY;
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (parsed && typeof parsed === "object") {
      value = Object.fromEntries(Object.entries(parsed).filter((e): e is [string, number] => typeof e[1] === "number"));
    }
  } catch {
    value = EMPTY;
  }
  cache = { raw, value };
  return value;
}

function write(next: TrailAnswers) {
  const raw = JSON.stringify(next);
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // Storage can be off; the answer then lasts as long as the page.
    cache = { raw, value: next };
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTrailAnswers(): TrailAnswers {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const trailActions = {
  answer(moveId: string, index: number) {
    write({ ...read(), [moveId]: index });
  },
  clear(moveId: string) {
    const rest = { ...read() };
    delete rest[moveId];
    write(rest);
  },
};
