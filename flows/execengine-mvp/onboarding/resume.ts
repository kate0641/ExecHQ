"use client";

import { useSyncExternalStore } from "react";

/**
 * Onboarding, left part way: the page she was on, the flow's answers, and what she had said on
 * her Positioning Statement. She comes back to it with nothing she typed lost. Cleared once she
 * finishes. In this browser only.
 */
const KEY = "exechq-execengine-mvp-onboarding";

export type Kept = { page?: string; flow?: unknown; north?: Record<string, unknown> };

export function readKept(): Kept | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Kept) : null;
  } catch {
    return null;
  }
}

export function keep(part: Kept) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...readKept(), ...part }));
  } catch {
    // Not being able to keep it is not worth failing over.
  }
}

export function clearKept() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // As above.
  }
}

const never = () => () => {};
/** True once the page is running in the browser, where what was kept can be read. */
export const useClient = () => useSyncExternalStore(never, () => true, () => false);
