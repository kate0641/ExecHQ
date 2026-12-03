import { useMemo, useSyncExternalStore } from "react";

/**
 * Her north star, carried from ExecEngine's onboarding into the Main Hub. Kept in this browser
 * only, like the rest of the prototype's state, under a key of its own so Erik Lite's is left alone.
 */
const STORAGE_KEY = "exechq-execengine-north-star";

export interface NorthStarSaved {
  /** Her statement as onboarding closed it. */
  statement: string;
  /** The direction she set there. */
  direction: string;
}

const listeners = new Set<() => void>();

export function saveNorthStar(saved: NorthStarSaved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be off; the Main Hub falls back to its sample.
  }
  for (const listener of listeners) listener();
}

function read(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

/** What onboarding saved, or null before the browser is read or when she has not been through it. */
export function useNorthStar(): NorthStarSaved | null {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => {
    try {
      const saved = JSON.parse(raw) as Partial<NorthStarSaved>;
      return typeof saved.statement === "string" && typeof saved.direction === "string"
        ? { statement: saved.statement, direction: saved.direction }
        : null;
    } catch {
      return null;
    }
  }, [raw]);
}
