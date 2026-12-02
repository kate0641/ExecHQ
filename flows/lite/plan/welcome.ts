import { useMemo, useSyncExternalStore } from "react";

/**
 * ExecEngine Lite: her north star, carried from onboarding to the Plan page's
 * welcome. Kept in this browser only, like the rest of the prototype's state.
 */
const STORAGE_KEY = "exechq-lite-north-star";

/** The query that tells the Plan page she has just arrived from onboarding. */
export const WELCOME_PARAM = "welcome";

export interface NorthStarSaved {
  /** Her statement as onboarding closed it. */
  statement: string;
  /** The direction she set there: where her plan starts from. */
  direction: string;
}

export function saveNorthStar(saved: NorthStarSaved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be off; the welcome falls back to her direction.
  }
}

function read(): string {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

const subscribe = () => () => {};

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
