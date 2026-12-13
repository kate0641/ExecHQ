"use client";

import { signalFor } from "@/flows/execengine-mvp/desktop/signal-wins";
import { useHome } from "@/flows/execengine-mvp/store";
import { useAwaiting } from "./awaiting";
import { landed, stillWaiting } from "./LogChat";
import type { DoneItem, Move } from "./home-days";

/** How long after "still waiting" Your Next Moves asks if there's news. */
export const FOLLOW_UP_DAYS = 7;

/** A pitch, as it reads mid-sentence: "your guest pitch to …". */
export const midSentence = (title: string) => `your ${title.charAt(0).toLowerCase()}${title.slice(1)}`;

export const LOG_MOVES_COPY = {
  winTitle: "A win to add",
  winBody: (title: string) => `Y${midSentence(title).slice(1)} landed. Add it to your Signal Picture so your momentum shows it.`,
  winAction: "Add the win",
  followTitle: "Any news on your pitch?",
  followBody: (title: string) => `A week ago you were still waiting to hear back on ${midSentence(title)}. If you’ve heard, log what happened.`,
  followAction: "Log it",
};
const C = LOG_MOVES_COPY;

/** A win's id, from what it was logged on. */
export const winId = (itemId: string) => `win-${itemId}`;


/**
 * What her logs add to Your Next Moves, first: a win to add for each pitch she logged as landed,
 * and a follow-up for each she logged as still waiting a week or more ago.
 */
export function useLogMoves(): Move[] {
  const home = useHome();
  const awaiting = useAwaiting();
  const moves: Move[] = [];
  for (const [id, log] of Object.entries(home.logs)) {
    if (log.kind !== "pitch") continue;
    if (landed(log)) {
      moves.push({
        kind: "win",
        id: winId(id),
        title: C.winTitle,
        body: C.winBody(log.title),
        action: C.winAction,
        signal: signalFor(log.title) ?? "speaking",
      });
    } else if (stillWaiting(log) && log.on !== undefined && home.day - log.on >= FOLLOW_UP_DAYS) {
      const item: DoneItem = awaiting.find((d) => d.id === id) ?? { id, kind: "pitch", title: log.title, detail: "", on: log.on };
      moves.push({ kind: "follow-up", id, title: C.followTitle, body: C.followBody(log.title), action: C.followAction, item });
    }
  }
  return moves;
}
