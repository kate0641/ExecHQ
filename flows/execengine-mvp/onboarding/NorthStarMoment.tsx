"use client";

import { Sheet } from "@/components/layout/Sheet";

/**
 * The moment between Continue and her Positioning Statement, after Erik's: a modal over the page,
 * blurred behind it. A dotted path draws from where she is, low at the left, over the rolling
 * lines to where she's going, high at the right, and the goal lands. It only ever climbs: up and to
 * the right. It closes itself when the goal has landed; Escape or a tap outside skips to her
 * statement.
 */
export const MOMENT_MS = 2600;

const COPY = {
  label: "Building your Positioning Statement",
  title: "Building your Positioning Statement",
  caption: "From where you are to where you’re going",
};

/** The rolling lines behind the path, top to bottom. */
const WAVES = [
  "M10 52 C70 64 120 36 180 42 S260 38 292 46",
  "M10 104 C70 116 130 84 190 92 S262 84 292 96",
  "M30 160 C90 170 150 140 210 146 S270 140 292 148",
];
/** Her way, from where she is to where she's going: it climbs the whole way. */
const ROUTE = "M44 140 C70 136 86 112 110 104 S150 104 172 96 S214 60 252 44";

export function NorthStarMoment({ open, onSkip, returnFocusTo }: { open: boolean; onSkip: () => void; returnFocusTo: () => HTMLElement | null }) {
  return (
    <Sheet open={open} onClose={onSkip} label={COPY.label} size="modal" className="north-moment path-moment" returnFocusTo={returnFocusTo}>
      <h2 className="north-moment__title" id="north-moment-title" tabIndex={-1}>
        {COPY.title}
      </h2>
      <svg className="north-moment__sky" viewBox="0 0 300 190" aria-hidden="true">
        <defs>
          {/* The dots show only where the drawing has reached. */}
          <mask id="path-moment-reach" maskUnits="userSpaceOnUse">
            <path className="path-moment__reach" d={ROUTE} pathLength={1} />
          </mask>
        </defs>
        {WAVES.map((d) => (
          <path key={d} className="path-moment__wave" d={d} />
        ))}
        <path className="path-moment__route" d={ROUTE} mask="url(#path-moment-reach)" />
        <circle className="path-moment__start" cx={44} cy={140} r={6} />
        <circle className="path-moment__start-dot" cx={44} cy={140} r={2} />
        <g className="path-moment__goal">
          <circle cx={252} cy={44} r={11} />
          <path d="M246 38 L258 50 M258 38 L246 50" />
        </g>
      </svg>
      <p className="path-moment__caption">{COPY.caption}</p>
    </Sheet>
  );
}
