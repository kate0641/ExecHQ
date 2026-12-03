import { useMemo, useSyncExternalStore } from "react";
import { resetSignalReports } from "@/lib/signal-reports";

/**
 * Her north star and what she told onboarding, carried into the Main Hub's Presence. Kept in this
 * browser only, like the rest of the prototype's state, under a key of its own so Erik Lite's is
 * left alone.
 */
const STORAGE_KEY = "exechq-execengine-north-star";

/** What she uploaded of her story so far in onboarding. */
export type StoryKind = "linkedin" | "resume";

export interface NorthStarSaved {
  /** Her statement as onboarding closed it: Presence's Your direction. */
  statement: string;
  /** Where she said she wants to go: Presence's aspired role. */
  direction: string;
  /** Her role today, as she typed it. */
  role: string;
  /** Refine It's four answers, Presence's four boxes. Empty when she skipped one. */
  goals: string[];
  strengths: string[];
  impact: string[];
  obstacles: string[];
  /** Her story so far, as she uploaded it (either, both or neither): where Presence's first
   *  signal numbers come from. */
  story: StoryKind[];
}

const listeners = new Set<() => void>();

export function saveNorthStar(saved: NorthStarSaved) {
  // A new onboarding starts her signals afresh from what she uploaded.
  resetSignalReports("onboarded");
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

const strings = (value: unknown): string[] => (Array.isArray(value) ? value.filter((x): x is string => typeof x === "string") : []);

/** What onboarding saved, or null before the browser is read or when she has not been through it. */
export function useNorthStar(): NorthStarSaved | null {
  const raw = useSyncExternalStore(subscribe, read, () => "");
  return useMemo(() => {
    try {
      const saved = JSON.parse(raw) as Partial<Record<keyof NorthStarSaved, unknown>>;
      if (typeof saved.statement !== "string" || typeof saved.direction !== "string") return null;
      return {
        statement: saved.statement,
        direction: saved.direction,
        role: typeof saved.role === "string" ? saved.role : "",
        goals: strings(saved.goals),
        strengths: strings(saved.strengths),
        impact: strings(saved.impact),
        obstacles: strings(saved.obstacles),
        story: strings(saved.story).filter((k): k is StoryKind => k === "linkedin" || k === "resume"),
      };
    } catch {
      return null;
    }
  }, [raw]);
}

/** The level above each, as ExecEngine suggests her next role. A director goes to VP, as most
 *  companies at this level skip senior director when they promote. */
const NEXT_LEVEL: [RegExp, string][] = [
  [/^(senior vice president|svp)\b/i, "EVP"],
  [/^(vice president|vp)\b/i, "SVP"],
  [/^(senior|sr\.?) director\b/i, "VP"],
  [/^director\b/i, "VP"],
  [/^head\b/i, "VP"],
  [/^(senior|sr\.?) manager\b/i, "Director"],
  [/^manager\b/i, "Senior Manager"],
];

/**
 * The role ExecEngine suggests she aims for: the next level up from her role today, in her
 * function as she wrote it ("Director of Marketing" → "VP of Marketing", "Senior Director,
 * Campaigns" → "VP, Campaigns"). Null for a title it can't read, the C-suite included, so the
 * aspired role starts empty for her to add.
 */
export function nextRole(today: string): string | null {
  const title = today.trim();
  for (const [level, next] of NEXT_LEVEL) {
    const match = title.match(level);
    if (match) return `${next}${title.slice(match[0].length)}`;
  }
  return null;
}
