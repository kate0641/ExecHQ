"use client";

import type { NorthStarSaved } from "@/flows/execengine-mvp/north-star";
import { signalRows, withAdded } from "@/lib/presence";
import { useAddedPresence, useBaseline, useCurrent } from "@/lib/presence-store";
import { useLoop } from "@/lib/loop-store";
import { useSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { SIGNAL_SOURCES, STORY_SIGNALS } from "@/mock/desktop";

const num = (s: string | number) => (typeof s === "number" ? s : Number(String(s).replace(/[^\d.-]/g, "")) || 0);

/**
 * Her six signals, as counts: her number today, where she started and how much it has grown. The
 * sample's come from its Signal Picture. Through onboarding, each comes from what she uploaded
 * (LinkedIn or her resume), else it is not added yet. Either way, a number she reports replaces the
 * one shown and her starting number stays, so what she has gained shows. Presence shows them, and
 * the box on Insights says how they have moved.
 */
export function useSignalNumbers(saved: NorthStarSaved | null) {
  const loop = useLoop();
  const added = useAddedPresence();
  const baseline = useBaseline();
  const current = useCurrent();
  const seeded = loop.homeState !== "first-return";
  const rows = signalRows(loop.today, withAdded(added), baseline, seeded, () => "", current);
  const mine = useSignalReports(saved ? "onboarded" : "sample");
  return SIGNAL_SOURCES.map((s) => {
    const own = mine[s.id] ?? {};
    let base: { now: number | null; start: number | null };
    if (!saved) {
      const row = rows.find((r) => r.id === s.id);
      base = { now: row ? num(row.now) : s.fallback, start: row ? num(row.then) : null };
    } else {
      const kind = saved.story.find((k) => STORY_SIGNALS[k][s.id] !== undefined);
      const read = kind ? STORY_SIGNALS[kind][s.id]! : null;
      base = { now: read, start: read };
    }
    const now = own.now ?? base.now;
    const start = base.start ?? own.start ?? null;
    return { ...s, now, start, grew: now !== null && start !== null ? Math.max(0, now - start) : 0 };
  });
}
