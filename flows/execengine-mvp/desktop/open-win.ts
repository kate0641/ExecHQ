"use client";

import { useNorthStar } from "@/flows/execengine-mvp/north-star";
import { useLoop } from "@/lib/loop-store";
import { noteWins, useNotedWins } from "@/flows/execengine-mvp/signal-reports";
import { SAMPLE_WIN, SIGNAL_SOURCES } from "@/mock/eric";
import { signalWins, type SignalWin } from "./signal-wins";
import { useHome } from "@/flows/execengine-mvp/store";

/**
 * The win her signals don't show yet that she hasn't added or set aside: the newest, one at a time.
 * With none of hers waiting, the prototype's sample win stands in, so a reviewer sees one.
 * Presence asks about it above her signals and the box on Insights can lead with it, so both read
 * it here, and adding it or setting it aside in either place clears it in both.
 */
export function useOpenWin(): { win: SignalWin | null; signal: string; setAside: () => void } {
  const loop = useLoop();
  const saved = useNorthStar();
  // She started the day she first finished onboarding (never later than the dock's today), else the
  // sample's start.
  const startedOn = saved
    ? saved.startedOn && saved.startedOn <= loop.today
      ? saved.startedOn
      : loop.today
    : loop.account.plan.startedOn;
  const reportsFor = saved ? "onboarded" : "sample";
  const noted = useNotedWins(reportsFor);
  // Hers first; with none waiting, the prototype's sample, until she adds it or sets it aside.
  // The sample is the podcast spot Home says is confirmed on Day 20; before then it hasn't happened.
  const day = useHome().day;
  const sample: SignalWin[] = day === 20 ? [{ ...SAMPLE_WIN, on: loop.today }] : [];
  const win = [...signalWins(loop.records, startedOn), ...sample].find((w) => !noted.includes(w.id)) ?? null;
  const signal = win ? (SIGNAL_SOURCES.find((s) => s.id === win.signal)?.label ?? "") : "";
  return { win, signal, setAside: () => (win ? noteWins(reportsFor, [win.id]) : undefined) };
}
