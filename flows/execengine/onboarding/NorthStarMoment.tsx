"use client";

import type { CSSProperties } from "react";
import { Sheet } from "@/components/layout/Sheet";

/**
 * ExecEngine Lite: the moment between Continue and her north star. A modal over the page, blurred
 * behind it: stars appear and join up into a constellation, then the north star flares gold at its
 * top. It closes itself when the star has landed; Escape or a tap outside skips to her statement.
 */
export const MOMENT_MS = 2600;

const COPY = {
  label: "Finding your north star",
  title: "Finding your north star",
};

/** The constellation: its stars, and the lines that join them, in the order they are drawn. */
const STARS = [
  { x: 40, y: 160, r: 3.5 },
  { x: 95, y: 120, r: 3 },
  { x: 150, y: 140, r: 3.5 },
  { x: 205, y: 95, r: 3 },
  { x: 255, y: 125, r: 2.5 },
];
const LINES: [number, number, number, number][] = [
  [40, 160, 95, 120],
  [95, 120, 150, 140],
  [150, 140, 205, 95],
  [205, 95, 255, 125],
  [205, 95, 170, 45],
];
const NORTH = "M170 19 C172 38 176 42 196 45 C176 48 172 52 170 71 C168 52 164 48 144 45 C164 42 168 38 170 19Z";

export function NorthStarMoment({ open, onSkip, returnFocusTo }: { open: boolean; onSkip: () => void; returnFocusTo: () => HTMLElement | null }) {
  return (
    <Sheet open={open} onClose={onSkip} label={COPY.label} className="sheet--modal north-moment" returnFocusTo={returnFocusTo}>
      <h2 className="north-moment__title" id="north-moment-title" tabIndex={-1}>
        {COPY.title}
      </h2>
      <svg className="north-moment__sky" viewBox="0 0 300 190" aria-hidden="true">
        {LINES.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} pathLength={1} style={{ "--i": i } as CSSProperties} />
        ))}
        {STARS.map((s, i) => (
          <circle key={i} className="north-moment__star" cx={s.x} cy={s.y} r={s.r} style={{ "--i": i } as CSSProperties} />
        ))}
        <circle className="north-moment__halo" cx={170} cy={45} r={16} />
        <path className="north-moment__north" d={NORTH} />
      </svg>
    </Sheet>
  );
}
