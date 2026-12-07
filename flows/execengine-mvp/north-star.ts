import { useMemo, useSyncExternalStore } from "react";
import { loopActions, useLoop } from "@/lib/loop-store";
import { resetSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { PRESENCE_PROFILE } from "@/mock/eric";
import { profileFiles } from "@/flows/execengine-mvp/phone/profile-files";

/**
 * ExecEngine MVP: her Positioning Statement and what she told onboarding, read by Presence on the
 * desktop and the phone, the check-in and Profile. A copy of the Main Hub's, under a key of its own
 * so the Main Hub's and Erik Lite's are left alone.
 */
const STORAGE_KEY = "exechq-execengine-mvp-north-star";

/** What she uploaded of her story so far in onboarding. */
export type StoryKind = "linkedin" | "resume";

export interface NorthStarSaved {
  /** Her statement as onboarding closed it: Presence's Your north star. */
  statement: string;
  /** Where she said she wants to go, in onboarding's words. */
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
  /** The day she first finished onboarding: what her signals have grown since. Kept when she
   *  revisits her north star. */
  startedOn?: string;
  /** The aspired role once she has set it on Presence; absent, ExecEngine suggests the next level
   *  up from her role today. */
  aspiredRole?: string;
  /** What the aspired role means to her, from Presence. */
  roleDetail?: string;
  /** Her four cards as they were before the reviewer's Day 3, 7 or 20 filled them in, so Day 1
   *  can put them back. */
  whoBefore?: WhoCards;
}

type WhoCards = Pick<NorthStarSaved, "goals" | "strengths" | "impact" | "obstacles">;

const listeners = new Set<() => void>();

function write(saved: NorthStarSaved) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    // Storage can be off; the Main Hub falls back to its sample.
  }
  for (const listener of listeners) listener();
}

/**
 * Onboarding's Get started. A first time starts her signals afresh from what she uploaded, and
 * from today. Revisiting her north star (`revisit`) keeps her numbers, the day she started, and
 * the aspired role she set on Presence.
 */
export function saveNorthStar(saved: NorthStarSaved, { revisit = false }: { revisit?: boolean } = {}) {
  const before = revisit ? parse(read()) : null;
  if (!before) resetSignalReports("onboarded");
  write(
    before
      ? { ...saved, startedOn: before.startedOn ?? saved.startedOn, aspiredRole: saved.aspiredRole ?? before.aspiredRole, roleDetail: before.roleDetail }
      : saved
  );
}

/** A change made on Presence, merged into what she has saved. Her signal numbers are left alone. */
export function updateNorthStar(change: Partial<NorthStarSaved>) {
  const before = parse(read());
  if (before) write({ ...before, ...change });
}

/** The four cards of Who you are, filled in: any she left empty takes the sample's, and what she
 *  wrote herself stays. Leadership Impact is left to her resume while she has one, so it still
 *  says so. The reviewer's Days 3, 7 and 20 start this way. */
export function fillWhoYouAre() {
  const before = parse(read());
  if (!before) return;
  const fill = (mine: string[], sample: readonly string[]) => (mine.length ? mine : [...sample]);
  const { goals, strengths, impact, obstacles } = before;
  write({
    ...before,
    whoBefore: before.whoBefore ?? { goals, strengths, impact, obstacles },
    goals: fill(before.goals, PRESENCE_PROFILE.goals.items),
    strengths: fill(before.strengths, PRESENCE_PROFILE.strengths.items),
    impact: profileFiles().some((f) => !/\.(png|jpe?g|heic|gif|webp)$/i.test(f)) ? before.impact : fill(before.impact, PRESENCE_PROFILE.impact.items),
    obstacles: fill(before.obstacles, PRESENCE_PROFILE.obstacles.items),
  });
}

/** Day 1: her four cards as onboarding left them, before a later day filled them in. */
export function unfillWhoYouAre() {
  const before = parse(read());
  if (!before?.whoBefore) return;
  const { whoBefore, ...rest } = before;
  write({ ...rest, ...whoBefore });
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
  return useMemo(() => parse(raw), [raw]);
}

function whoCards(value: unknown): WhoCards | undefined {
  if (!value || typeof value !== "object") return undefined;
  const v = value as Record<string, unknown>;
  return { goals: strings(v.goals), strengths: strings(v.strengths), impact: strings(v.impact), obstacles: strings(v.obstacles) };
}

const optional = (value: unknown) => (typeof value === "string" ? value : undefined);

function parse(raw: string): NorthStarSaved | null {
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
      startedOn: optional(saved.startedOn),
      aspiredRole: optional(saved.aspiredRole),
      roleDetail: optional(saved.roleDetail),
      whoBefore: whoCards(saved.whoBefore),
    };
  } catch {
    return null;
  }
}

/**
 * Her role today, one title wherever it shows: Profile's Current title and Presence's Today. Hers
 * from onboarding once she has been through it, else the account's.
 */
export function useRoleToday(): string {
  const saved = useNorthStar();
  const account = useLoop().account;
  return saved ? saved.role : (account.jobTitle ?? "");
}

/** A new role today, from Profile or Presence: written to both, so neither falls behind. */
export function saveRoleToday(title: string) {
  loopActions.updateAccount({ jobTitle: title || undefined });
  updateNorthStar({ role: title });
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
