/**
 * Which state the box at the top of Insights & Opportunities shows, picked by the reviewer in the
 * dock (Kate 3 Dec). Six states: her first visit, where it explains ExecEngine; then a day led by a
 * deadline, a win to add, her weekly check-in, or nothing urgent; and caught up, once she has done
 * everything. The box can't be closed.
 *
 * An external store read through useSyncExternalStore. The pick is mirrored to localStorage, so a
 * reload keeps it. The server, and the first paint, take it as not known yet, so
 * the box never flashes in and out. The dock's reset goes back to the first visit.
 */

import { useSyncExternalStore } from "react";

const KEY = "exechq.insights-box";

export type InsightsBoxState = "welcome" | "deadline" | "win" | "checkin" | "everyday" | "caught-up";

/** In the dock's order. */
export const INSIGHTS_BOX_STATES: readonly InsightsBoxState[] = ["welcome", "deadline", "win", "checkin", "everyday", "caught-up"];

export interface InsightsBox {
  state: InsightsBoxState;
}

const listeners = new Set<() => void>();
let cached: InsightsBox | null = null;

function save(visit: InsightsBox) {
  cached = visit;
  try {
    window.localStorage.setItem(KEY, visit.state);
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** Read once a page load: the state picked last. */
function arrive(): InsightsBox {
  let stored: string | null = null;
  try {
    stored = window.localStorage.getItem(KEY);
  } catch {
    stored = null;
  }
  const state = INSIGHTS_BOX_STATES.find((s) => s === stored) ?? "welcome";
  return { state };
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** The box's state, or null until the browser has said (on the server and the first paint). */
export function useInsightsBox(): InsightsBox | null {
  return useSyncExternalStore(
    subscribe,
    () => (cached ??= arrive()),
    () => null
  );
}

/** The dock's pick: the box shows that state. */
export function pickBoxState(state: InsightsBoxState): void {
  save({ state });
}

/** The state showing now, for the dock: null on the server. */
export function useBoxState(): InsightsBoxState | null {
  return useInsightsBox()?.state ?? null;
}

/** The dock's reset: back to her first visit. */
export function resetInsightsBox(): void {
  save({ state: "welcome" });
}
