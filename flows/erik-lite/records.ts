import { useMemo } from "react";
import { libraryItems, type LibraryItem } from "@/lib/library";
import type { LoopRecord } from "@/lib/loop";
import { useLoop, type LoopView } from "@/lib/loop-store";
import { ACTION_QUEUE } from "@/mock/plan";
import { LIBRARY_SEED, type ArtifactMeta } from "@/mock/playbook";
import { liteStep } from "./moves";

/**
 * ExecEngine Lite's names for what she has made (Kate, 2 Dec). Lite's ExecEngine knows only what she
 * told it, not her calendar, so a piece made for a move is named for what the move does, as the move
 * is (./moves), not for a meeting. The real product's records are unchanged; Lite reads them through
 * `useLiteLoop` and `liteLibraryItems`.
 */
const TITLES: Record<string, string> = {
  "Brief for your manager check-in": "Brief for your manager on the scope you want",
  "Pitch for the Q1 planning review": "Pitch to lead work beyond your team",
  "Build a stakeholder message map for the workstream": "Map what each team around you needs to hear",
  "Plan your first conversation with the review’s sponsor": "Plan a conversation with a senior sponsor",
};

/** The line under a piece in her library, where the seed's names a meeting. */
const PREVIEWS: Record<string, string> = {
  "check-in-brief": "Objective: agree with my manager the scope I take on next.",
  pitch: "I’d like to put myself forward to lead marketing’s part of next year’s planning.",
};

export function liteRecord(record: LoopRecord): LoopRecord {
  const title = TITLES[record.title];
  return title ? { ...record, title } : record;
}

/** Her Loop, with what she has made in Lite's names. */
export function useLiteLoop(): LoopView {
  const loop = useLoop();
  const records = useMemo(() => loop.records.map(liteRecord), [loop.records]);
  const followUp = useMemo(() => (loop.followUp ? liteRecord(loop.followUp) : undefined), [loop.followUp]);
  const lastWorkedOn = useMemo(() => (loop.lastWorkedOn ? liteRecord(loop.lastWorkedOn) : undefined), [loop.lastWorkedOn]);
  return useMemo(() => ({ ...loop, records, followUp, lastWorkedOn }), [loop, records, followUp, lastWorkedOn]);
}

const LITE_SEED: Record<string, ArtifactMeta> = Object.fromEntries(
  Object.entries(PREVIEWS)
    .filter(([id]) => LIBRARY_SEED[id])
    .map(([id, preview]) => [id, { ...LIBRARY_SEED[id], preview }])
);

/** Her library in Lite's words: each piece's line and the move it serves. */
export function liteLibraryItems(records: readonly LoopRecord[], extra: Readonly<Record<string, ArtifactMeta>> = {}): LibraryItem[] {
  return libraryItems(records.map(liteRecord), { ...LITE_SEED, ...extra }).map((item) => {
    const step = item.step ? ACTION_QUEUE.find((s) => s.title === item.step) : undefined;
    return step ? { ...item, step: liteStep(step).title } : item;
  });
}
