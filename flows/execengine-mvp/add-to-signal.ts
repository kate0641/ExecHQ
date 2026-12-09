"use client";

import { useNorthStar } from "@/flows/execengine-mvp/north-star";
import { saveSignalReport, useSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { useSignalNumbers } from "@/flows/execengine-mvp/desktop/signal-numbers";

/**
 * One more on a signal in her Signal Picture, with nothing for her to fill in: a win she adds, or
 * an event she logged going to. A signal she had no number for starts from nothing.
 */
export function useAddToSignal(): (signal: string) => void {
  const saved = useNorthStar();
  const who = saved ? "onboarded" : "sample";
  const signals = useSignalNumbers(saved);
  const mine = useSignalReports(who);
  return (signal) => {
    const s = signals.find((x) => x.id === signal);
    if (s) saveSignalReport(who, s.id, { now: (s.now ?? 0) + 1, start: mine[s.id]?.start ?? (s.now === null ? 0 : undefined) });
  };
}
