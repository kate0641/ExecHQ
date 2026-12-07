import { useSyncExternalStore } from "react";

/**
 * Whether she has closed the welcome that opens over Home on Day 1, kept in the browser so it
 * opens only the first time. The server, and the first paint, take it as seen, so it never flashes.
 * The reviewer's Day 1 makes it unseen again.
 */
const KEY = "exechq-execengine-mvp-welcome-seen";
const listeners = new Set<() => void>();
let cached: boolean | null = null;

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) === "seen";
  } catch {
    return true;
  }
}

function save(seen: boolean) {
  cached = seen;
  try {
    if (seen) window.localStorage.setItem(KEY, "seen");
    else window.localStorage.removeItem(KEY);
  } catch {
    // Not being able to keep it is not worth failing over.
  }
  for (const listener of listeners) listener();
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useWelcomeSeen(): boolean {
  return useSyncExternalStore(subscribe, () => (cached ??= read()), () => true);
}

export const markWelcomeSeen = () => save(true);
export const resetWelcome = () => save(false);
