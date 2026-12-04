/**
 * Which state the box at the top of Insights & Opportunities shows, picked by the reviewer in the
 * dock (Kate 3 Dec). Six states: her first visit, where it explains ExecEngine; then a day led by a
 * deadline, a win to add, her weekly check-in, or nothing urgent; and caught up, once she has done
 * or put off everything. The box can't be closed.
 *
 * An external store read through useSyncExternalStore. The pick is mirrored to localStorage, so a
 * reload keeps it. The server, and the first paint, take it as not known yet, so
 * the box never flashes in and out. The dock's reset goes back to the first visit.
 */

import { useSyncExternalStore } from "react";

const KEY = "exechq.eric-box";

export type EricBoxState = "welcome" | "deadline" | "win" | "checkin" | "everyday" | "caught-up";

/** In the dock's order. */
export const ERIC_BOX_STATES: readonly EricBoxState[] = ["welcome", "deadline", "win", "checkin", "everyday", "caught-up"];

export interface EricVisit {
  state: EricBoxState;
}

const listeners = new Set<() => void>();
let cached: EricVisit | null = null;

function save(visit: EricVisit) {
  cached = visit;
  try {
    window.localStorage.setItem(KEY, visit.state);
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** Read once a page load: the state picked last. */
function arrive(): EricVisit {
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    stored = null;
  }
  const state = ERIC_BOX_STATES.find((s) => s === stored) ?? "welcome";
  return { state };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The box's state, or null until the browser has said (on the server and the first paint). */
export function useEricVisit(): EricVisit | null {
  return useSyncExternalStore(
    subscribe,
    () => (cached ??= arrive()),
    () => null
  );
}

/** The dock's pick: the box shows that state. */
export function pickBoxState(state: EricBoxState): void {
  save({ state });
}

/** The state showing now, for the dock: null on the server. */
export function useBoxState(): EricBoxState | null {
  return useEricVisit()?.state ?? null;
}

/** The dock's reset: back to her first visit. */
export function resetEricVisit(): void {
  save({ state: "welcome" });
}
