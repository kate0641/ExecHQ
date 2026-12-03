import { GOAL_SIGNALS, SIGNAL_SOURCES, SIGNAL_TARGETS, type SignalSourceId, type TargetLevel } from "@/mock/eric";

/** The level of an aspired role, read from its title; null for one it can't read. */
const LEVELS: [RegExp, TargetLevel][] = [
  [/^(chief|c[a-z]o\b|evp|executive vice president|president)\b/i, "executive"],
  [/^(senior vice president|svp)\b/i, "svp"],
  [/^(vice president|vp|head)\b/i, "vp"],
  [/^((senior|sr\.?) )?director\b/i, "director"],
  [/^((senior|sr\.?) )?manager\b/i, "senior-manager"],
];

export function levelOf(role: string): TargetLevel | null {
  const title = role.trim();
  return LEVELS.find(([pattern]) => pattern.test(title))?.[1] ?? null;
}

/** Half again, kept to round numbers: hundreds for followers, whole numbers for the rest. */
const raise = (id: SignalSourceId, n: number) => (id === "linkedin" ? Math.round((n * 1.5) / 100) * 100 : Math.ceil(n * 1.5));

/**
 * Her six targets: the level of her aspired role sets them (a VP's when it can't read one), and
 * each signal her goals point at is raised by half again. `raised` lists those, in order.
 */
export function targetsFor(aspiredRole: string, goals: string[]) {
  const level = levelOf(aspiredRole);
  const base = SIGNAL_TARGETS[level ?? "vp"];
  const said = goals.join("\n");
  const raised = SIGNAL_SOURCES.filter((s) => GOAL_SIGNALS[s.id].test(said)).map((s) => s.id);
  const goal = Object.fromEntries(
    SIGNAL_SOURCES.map((s) => [s.id, raised.includes(s.id) ? raise(s.id, base[s.id]) : base[s.id]])
  ) as Record<SignalSourceId, number>;
  return { goal, level, raised };
}
