/**
 * Which visit to the Main Hub this is, and whether she closed the box at the top of Insights &
 * Opportunities on it. Every page load is a new visit, so a reviewer sees the box change by
 * reloading. The box comes back on every visit, with what that visit brings; Close hides it until
 * the next one.
 *
 * An external store read through useSyncExternalStore and mirrored to localStorage. The server, and
 * the first paint, take it as not known yet, so the box never flashes in and out. The dock's reset
 * starts again from visit one.
 */

import { useSyncExternalStore } from "react";

const KEY = "exechq.eric-visit";

export interface EricVisit {
  /** 1 on her first visit, counting up each page load. */
  n: number;
  /** Whether she closed the box on this visit. */
  closed: boolean;
}

const listeners = new Set<() => void>();
let cached: EricVisit | null = null;

function save(visit: EricVisit) {
  cached = visit;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(visit));
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

/** Read once a page load: the visit before this one, plus one, and the box open again. */
function arrive(): EricVisit {
  let before = 0;
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? "null") as Partial<EricVisit> | null;
    before = Number(stored?.n) || 0;
  } catch {
    before = 0;
  }
  const visit = { n: before + 1, closed: false };
  try {
    window.localStorage.setItem(KEY, JSON.stringify(visit));
  } catch {
    // As above.
  }
  return visit;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** This visit, or null until the browser has said (on the server and the first paint). */
export function useEricVisit(): EricVisit | null {
  return useSyncExternalStore(
    subscribe,
    () => (cached ??= arrive()),
    () => null
  );
}

/** Close the box until her next visit. */
export function closeForThisVisit(): void {
  save({ n: (cached ??= arrive()).n, closed: true });
}

/** The dock's reset: this page load becomes her first visit again. */
export function resetEricVisit(): void {
  save({ n: 1, closed: false });
}
