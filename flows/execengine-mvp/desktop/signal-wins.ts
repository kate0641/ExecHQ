import type { LoopDate, LoopRecord } from "@/lib/loop";
import type { SignalSourceId } from "@/mock/desktop";

/** Something she logged elsewhere that belongs in one of her signals. */
export interface SignalWin {
  /** The record it came from, so a reminder is shown once. */
  id: string;
  signal: SignalSourceId;
  /** Her pitch or post, as it reads mid-sentence. */
  name: string;
  on: LoopDate;
  kind: "pitch" | "post";
}

/** What a pitch that went well was for, read from its title, where it went and what happened. */
const PITCH_SIGNALS: [RegExp, SignalSourceId][] = [
  [/\bpodcast/i, "podcast"],
  [/\b(conference|summit|panel|talk|keynote|stage|speak\w*|webinar)\b/i, "speaking"],
  [/\b(press|journalist|editor|reporter|quoted|magazine|trade publication)\b/i, "press"],
  // An op-ed, column or byline is her own writing, published.
  [/\b(op.?ed|column|byline|guest article)/i, "writing"],
];

/** The signal a pitch counts towards, read from what it was: a show, a stage or the press. */
export const signalFor = (said: string): SignalSourceId | undefined => PITCH_SIGNALS.find(([words]) => words.test(said))?.[1];

/**
 * Her wins since she started that her signals don't show yet: a pitch to a show, a stage or the
 * press that she logged as having gone well (in the Content Library's Log what happened), and a
 * post she marked published. Newest first.
 */
export function signalWins(records: readonly LoopRecord[], since: LoopDate): SignalWin[] {
  const wins: SignalWin[] = [];
  for (const r of records) {
    if (r.kind === "pitch" && r.outcome?.type === "positive" && r.outcome.on >= since) {
      const said = [r.title, r.channel, r.contact, r.outcome.detail].filter(Boolean).join(" ");
      const signal = PITCH_SIGNALS.find(([words]) => words.test(said))?.[1];
      if (signal) wins.push({ id: r.id, signal, name: r.name, on: r.outcome.on, kind: "pitch" });
    }
    if (r.kind === "thought-leadership" && r.usedOn && r.usedOn >= since) {
      wins.push({ id: r.id, signal: "writing", name: r.name, on: r.usedOn, kind: "post" });
    }
  }
  return wins.sort((a, b) => (a.on < b.on ? 1 : -1));
}
