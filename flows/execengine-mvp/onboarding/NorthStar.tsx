"use client";

import { useCallback, useEffect, useId, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { keep, readKept, useClient } from "./resume";
import { ChipGroup } from "@/components/form/ChipGroup";
import { StepActions } from "@/components/onboarding/StepActions";
import { Input } from "@/components/form/Input";
import { MicButton } from "@/components/form/MicButton";
import { GuidePage } from "@/components/onboarding/GuidePage";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { FIRST_DIRECTIONS, MORE_DIRECTIONS } from "./directions";
import { NorthStarAgent } from "./NorthStarAgent";
import { useDictation } from "./shared/useDictation";
import { AGENT_QUESTIONS } from "./deeper-questions";
import { OnboardingSteps } from "@/components/onboarding/OnboardingSteps";
import { POSITIONING_MOMENT_MS, PositioningMoment } from "./PositioningMoment";
import { readFor, sharpenedFor } from "./north-read";
import { saveProfileFiles } from "@/flows/execengine-mvp/phone/profile-files";
import { ONBOARDING_VOICE, filesPhrase } from "@/mock/desktop";
import { FillFromFile, type FillFromFileStatus } from "@/components/presence/FillFromFile";
import { Disc } from "@/components/primitives/Disc";
import { CloseButton } from "@/components/primitives/CloseButton";
import { Sheet } from "@/components/layout/Sheet";
import { StatementCard } from "@/components/presence/StatementCard";

/**
 * ExecEngine Lite: Your north star. The first thing she does after her account:
 * where she is now and where she wants to go.
 *
 * Both questions are open on arrival and both must be answered to move on: her role
 * today, and where she wants to go, where she can tap more than one and Show more opens the rest. Go deeper opens the four deeper questions on the same
 * page. Continue gathers what she said into a card and hands over to the advisor, as a
 * conversation: her resume, now or later, then the card closes up into one sentence, her
 * statement, with what it does. Then ExecEngine asks whether to get started with it (step 5):
 * Get started goes to Home; Go deeper opens the advisor's drawer to sharpen the statement with
 * questions she has not answered yet (step 6); Edit it opens the sentence to change by hand.
 */

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId">;

/** What her Positioning Statement gives her, said on this page. */
export const PLAN_GIVES = ["Something to work on each day", "Insights to level up", "A check-in each week to adjust your\u00a0trajectory", "Private to you: your organization never\u00a0sees\u00a0it"] as const; // Joined words (\u00a0) set where each line breaks: "your trajectory", "never sees it" (13 Dec)
/** The icon in front of each, as bullets on this page. */
const GIVES_ICONS = ["target", "lightbulb", "calendar", "lock"] as const;

/** Where she can go: the five first, then the rest behind Show more. Not sure is left to go deeper. */
const DIRECTIONS = [...FIRST_DIRECTIONS, ...MORE_DIRECTIONS];

/** Her picks, then her own words, as one direction: "take on a bigger leadership role and be seen
 *  as an executive". */
function joinDirections(parts: readonly string[]): string {
  const said = parts.map((part, index) => (index ? lowerFirst(part.replace(/[.]$/, "")) : part.replace(/[.]$/, "")));
  return said.length > 1 ? `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}` : (said[0] ?? "");
}

export interface NorthStarAnswers {
  /** Her role today; empty when she left it. */
  role: string;
  direction: string;
  /** How she got there: a prompt (or ExecEngine's suggestion), or her own words. */
  source: "prompted" | "free";
  /** The deeper questions, by id, for those she answered. */
  deeper: Record<string, string[]>;
  /** Whether she added her resume, and the statement the card closed up into. */
  resume: boolean;
  statement: string;
  /** The role she aims for, if she set it in Edit. */
  aspiredRole?: string;
}

/** After Continue: what she said, gathered on a card; then her statement ("editing" while she
 *  changes it by hand). */
type Step = "gathered" | "done" | "editing";

/** Lite experiment: before Continue the step is three screens, each flying in from the right. The
 *  intro draws the map (two dots, a line between them) and drops in what her Positioning Statement gives her;
 *  then where she is now (the left dot pulsing); then where she wants to go (the line joins
 *  the dots, the right one pulsing). */
type Stage = "intro" | "now" | "go";

/** What she has said on this page, kept if she leaves part way. */
type NorthKept = {
  stage: Stage;
  talking: boolean;
  roleText: string;
  dirText: string;
  picks: string[];
  own: string[];
  suggested: string;
  deeper: Record<string, string[]>;
  step: Step;
  files: string[];
  upload: "adding" | "read";
  shaped: string | null;
};

/** Lite experiment: on the three screens before Continue, the way on is a smaller button on the right
 *  with Previous, a text link, on the left. They sit under the content, not pinned to the foot
 *  of the screen. */
function StageNav({
  label,
  onNext,
  disabled = false,
  onPrevious,
  previousLabel = COPY.previous,
}: {
  label: string;
  onNext: () => void;
  disabled?: boolean;
  onPrevious?: () => void;
  previousLabel?: string;
}) {
  return (
    <StepActions
      className="north-nav"
      size="sm"
      primaryLabel={label}
      primaryIcon="chevron"
      onPrimary={onNext}
      primaryDisabled={disabled}
      secondaryLabel={onPrevious ? previousLabel : undefined}
      secondaryIcon="chevron-left"
      onSecondary={onPrevious}
    />
  );
}

/** The map in the dark header: where she is, the line, where she is going. Decorative: each
 *  screen's title says the same thing in words. */
/** Lite experiment: the header's map, the trail to an X from Building your Positioning
 *  Statement, in place of two dots on a straight line. The intro shows it still: the start, the
 *  trail and the X. Where you are now pulses the start. Where you want to go draws the trail from
 *  the start, then pulses the X. Drawn at this size; the SVG scales with the header. */
const TRAIL_W = 288;
const TRAIL_H = 84;
// Deep swings, climbing overall: from low left, over a crest and through a dip, up to the goal.
const TRAIL_PATH = "M7.5 70 C36 80 46 22 94 26 S138 80 178 64 S222 10 272 16";
// The pin (24) has its outer edge 7.5 left of its point, so the edge sits on the column's left edge.
const TRAIL_START = { x: 7.5, y: 70 };
// The goal's circle (32) ends flush with the map's right edge.
const TRAIL_END = { x: 272, y: 16 };
// The line starts this far under the pin's point, so it neither meets nor tucks under the pin (15 Dec).
const TRAIL_START_GAP = 6;

/** The most the map is drawn up: the phone's column (345 across 288). On a wider column the trail
 *  stretches sideways instead, so the pin, the star and the dots keep the phone's size beside the
 *  words rather than growing with the width. */
const TRAIL_MAX_SCALE = 1.2;

/** How much of the sideways stretch the waves also take in height: on a wide column (desktop) the
 *  map grows taller too, more than it widens, so the curves read more dramatic there than on the
 *  phone without the icons growing. */
const TRAIL_LIFT = 1.2;
/** The tallest the waves grow: the split screen's depth, so a full-width map (the intro on web)
 *  doesn't tower over the words. */
const TRAIL_MAX_LIFT = 1.85;

/** The trail spread to a wider map: x so the goal's disc still ends at the right edge, y so the
 *  swings deepen with it. */
function stretchTrail(width: number) {
  const across = (width - 16 - TRAIL_START.x) / (TRAIL_END.x - TRAIL_START.x);
  const up = Math.min(1 + (across - 1) * TRAIL_LIFT, TRAIL_MAX_LIFT);
  const spanX = (x: number) => TRAIL_START.x + (x - TRAIL_START.x) * across;
  const spanY = (y: number) => y * up;
  const round = (v: number) => Math.round(v * 100) / 100;
  let n = 0;
  const d = TRAIL_PATH.replace(/-?\d+(\.\d+)?/g, (num) => {
    const v = Number(num);
    return String(round(n++ % 2 === 0 ? spanX(v) : spanY(v)));
  });
  // The drawn line: the same trail, its first point dropped just under the pin.
  const line = d.replace(/^M(-?[\d.]+) (-?[\d.]+)/, (_, x, y) => `M${x} ${round(Number(y) + TRAIL_START_GAP)}`);
  return {
    d,
    line,
    height: round(TRAIL_H * up),
    start: { x: TRAIL_START.x, y: spanY(TRAIL_START.y) },
    end: { x: spanX(TRAIL_END.x), y: spanY(TRAIL_END.y) },
  };
}

/** The intro's trail map: a one-off illustration by design (approved 13 Dec), not a library
 *  component. Its pin and goal are the library's Disc; the dotted path is artwork for this screen. */
function TrailMap({ stage, done = false }: { stage: Stage; done?: boolean }) {
  const mask = `trail-map-${useId().replace(/:/g, "")}`;
  const ref = useRef<SVGSVGElement>(null);
  const walked = useRef<SVGPathElement>(null);
  // How far along the trail each stop sits, as a share of its length: the map fills the trail
  // solid up to her stop (14 Dec).
  const [stops, setStops] = useState<[number, number]>([0.33, 0.66]);
  const [drawn, setDrawn] = useState(TRAIL_W);
  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    const fit = () => {
      const across = svg.getBoundingClientRect().width;
      if (across > 0) setDrawn(Math.max(TRAIL_W, across / TRAIL_MAX_SCALE));
    };
    fit();
    const watch = new ResizeObserver(fit);
    watch.observe(svg);
    return () => watch.disconnect();
  }, []);
  const { d, line, height, start, end } = stretchTrail(drawn);
  // The stops are the trail's two turning points: the crest and the far side of the dip.
  const pairs = (d.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
  const stopAt = (k: number) => ({ x: pairs[k * 2], y: pairs[k * 2 + 1] });
  const stopA = stopAt(3);
  const stopB = stopAt(5);
  useEffect(() => {
    const path = walked.current;
    if (!path || typeof path.getTotalLength !== "function") return;
    const total = path.getTotalLength();
    if (!total) return;
    // The share of the length nearest each stop, found by walking the path.
    const near = (p: { x: number; y: number }) => {
      let best = 0, gap = Infinity;
      for (let i = 0; i <= 400; i++) {
        const q = path.getPointAtLength((total * i) / 400);
        const g = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
        if (g < gap) { gap = g; best = i / 400; }
      }
      return best;
    };
    setStops([near(stopA), near(stopB)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [d]);
  const reached = done ? 1 : stage === "go" ? stops[1] : stage === "now" ? stops[0] : 0;
  const before = stage === "go" ? stops[0] : stage === "now" ? 0 : 0;
  return (
    <svg
      ref={ref}
      className={`trail-map trail-map--${stage}${done ? " trail-map--done" : ""}`}
      viewBox={`0 0 ${drawn} ${height}`}
      aria-hidden="true"
      style={{ "--trail-reached": reached, "--trail-before": before } as React.CSSProperties}
    >
      <defs>
        <mask id={mask} maskUnits="userSpaceOnUse" x={0} y={0} width={drawn} height={height}>
          <path className="trail-map__reveal" d={line} pathLength={1} />
        </mask>
        <radialGradient id={`${mask}-glow`}>
          <stop className="trail-map__glow-core" offset="0" />
          <stop className="trail-map__glow-edge" offset="1" />
        </radialGradient>
      </defs>
      <path className="trail-map__trail" d={line} mask={`url(#${mask})`} />
      {/* The way she has come: solid, up to her stop (every size). */}
      <path ref={walked} className="trail-map__walked" d={line} pathLength={1} />
      <circle
        className={`trail-map__stop${stage !== "intro" ? " trail-map__stop--reached" : ""}`}
        cx={stopA.x}
        cy={stopA.y}
        r={5}
      />
      <circle
        className={`trail-map__stop${stage === "go" ? " trail-map__stop--reached" : ""}`}
        cx={stopB.x}
        cy={stopB.y}
        r={5}
      />
      {/* Before she's done, the end is an open circle; the star comes when she is. */}
      <circle className="trail-map__end" cx={end.x} cy={end.y} r={7} />
      <circle className="trail-map__pulse trail-map__pulse--start" cx={start.x} cy={start.y} r={5} />
      {/* Where she is: the library's pin at 24, dropped with its point on the trail's start (the
          icon's point sits at 12, 21 in its 24 box). */}
      <g className="trail-map__pin" transform={`translate(${start.x - 12} ${start.y - 21})`}>
        <Icon name="pin" size={24} />
      </g>
      {/* When she's done the star radiates: a warm glow breathing behind it (15 Dec). */}
      <circle className="trail-map__glow" cx={end.x} cy={end.y} r={34} fill={`url(#${mask}-glow)`} />
      <circle className="trail-map__pulse trail-map__pulse--end" cx={end.x} cy={end.y} r={8} />
      {/* Where she is going: the star in the secondary Disc, centred on the trail's end. */}
      <foreignObject className="trail-map__goal" x={end.x - 16} y={end.y - 16} width={32} height={32}>
        <Disc tone="secondary" icon="star" />
      </foreignObject>
    </svg>
  );
}

/** A sentence for her statement from one answer: her own voice, from the option, or from her words. */
type Clause = (answer: string) => string;

interface DeeperQuestion {
  id: string;
  ask: string;
  /** Its line on the card. */
  label: string;
  options: string[];
  /** How many she can pick; one unless said. */
  max?: number;
  /** What the answer adds to her statement when she goes deeper on it. */
  clause: Clause;
  /** ExecEngine's reply to each option: what it hears, and a little of why it matters. General
   *  patterns among leaders at her level, never facts about her it can't know. */
  reacts: Partial<Record<string, string>>;
  /** Its reply to an answer in her own words. */
  heard: string;
}

const COPY = {
  kicker: "Your Positioning Statement",
  title: "Where you are, and where you’re going",
  lede: "Your Positioning Statement steers the guidance and insights to help you get from where you are to where you want to go.",
  /** What her Positioning Statement gives her, as tags under the lede. */
  planGives: PLAN_GIVES,
  optional: "Optional",
  /** The Next buttons say where they go. */
  nextNow: "Next: Where You Are",
  nextGo: "Next: Where You’re Going",
  previous: "Previous",
  now: {
    title: "Where you are now",
    lede: "Your title is enough to start. Your resume or LinkedIn bio adds detail about your experience and strengths, so your plan begins with a comprehensive picture.",
  },
  go: {
    title: "Where do you want to go?",
    lede: "Where do you want to grow next? Describe the role, impact, or change you’re working toward. Not sure yet? ExecEngine can help you explore your options.",
    /** The field's label. */
    label: "Where you want to go, in your words",
  },
  role: {
    ask: "What’s your role today?",
    options: ["Senior manager", "Director", "Senior director", "Vice president", "Senior vice president"],
    placeholder: "Your title, in your words",
    suggestLabel: "Or tap one to fill it in",
  },
  direction: {
    ask: "Where do you want to go?",
    placeholder: "In your words, or tap any below",
    suggestLabel: "Or tap as many as fit",
    more: "Show more",
    fewer: "Show fewer",
  },
  deeper: {
    open: "I can’t decide: go deeper",
    note: "ExecEngine asks four questions and suggests a direction from your answers.",
    /** The deeper questions. Desired role and current title are the two above. */
    questions: [
      {
        id: "obstacle",
        ask: "What’s your biggest career obstacle right now?",
        label: "In the way",
        clause: (a) =>
          ({
            "Not visible enough to senior leaders": "Right now, I’m not visible enough to senior leaders.",
            "No clear path to the next level": "Right now, I can’t see a clear path to the next level.",
            "Too deep in the day-to-day": "Right now, I’m too deep in the day-to-day.",
            "Hard to show my impact": "Right now, my impact is hard to show.",
            "A restructure has changed the picture": "Right now, a restructure has changed the picture.",
          })[a] ?? `What’s in the way: ${lowerFirst(a)}.`,
        options: [
          "Not visible enough to senior leaders",
          "No clear path to the next level",
          "Too deep in the day-to-day",
          "Hard to show my impact",
          "A restructure has changed the picture",
        ],
        reacts: {
          "Not visible enough to senior leaders":
            "That’s one of the most common blocks at your level. The work is usually strong; the people deciding just don’t see enough of it. The good news: visibility moves faster than most things.",
          "No clear path to the next level":
            "That’s often because the next level isn’t a bigger version of your job, it’s a different one. Naming what it looks like is half the work.",
          "Too deep in the day-to-day":
            "Common for strong operators: being relied on can keep you where you are. Your moves can protect a little time each week for work that looks ahead.",
          "Hard to show my impact":
            "Usually the impact is there; it just isn’t written down in the terms senior leaders use. That’s very fixable.",
          "A restructure has changed the picture":
            "Restructures change who decides and what matters. That can open doors as well as close them, especially for people who move early.",
        },
        heard: "Thanks, that helps. Knowing what’s in the way tells me where your moves should start.",
      },
      {
        id: "success",
        ask: "What does success look like in 12 months?",
        label: "In 12 months",
        clause: (a) =>
          ({
            "In the bigger role": "In 12 months, I want to be in the bigger role.",
            "Clearly next in line for it": "In 12 months, I want to be clearly next in line.",
            "Known beyond my own team": "In 12 months, I want to be known beyond my own team.",
            "Leading a major initiative": "In 12 months, I want to be leading a major initiative.",
            "Moved to another part of the company": "In 12 months, I want to have moved to another part of the company.",
          })[a] ?? `In 12 months: ${lowerFirst(a)}.`,
        options: [
          "In the bigger role",
          "Clearly next in line for it",
          "Known beyond my own team",
          "Leading a major initiative",
          "Moved to another part of the company",
        ],
        reacts: {
          "In the bigger role": "A clear goal. Twelve months is a real window for a step up, as long as the people who decide know you want it.",
          "Clearly next in line for it": "Good framing. Being the obvious next choice mostly comes down to who already sees you doing the bigger job.",
          "Known beyond my own team": "That’s the move from trusted to known. It usually starts with one piece of work across teams that people talk about.",
          "Leading a major initiative": "Big initiatives are where people get seen at the next level. The trick is putting your hand up before the work is handed out.",
          "Moved to another part of the company": "Moving inside is often easier than it looks: your record comes with you. Someone on the other side just has to know your name.",
        },
        heard: "Good. That gives us something clear to aim at.",
      },
      {
        id: "growth",
        ask: "What are your core growth goals? Pick up to three.",
        label: "Growing in",
        max: 3,
        clause: (a) => `I’m working on ${lowerFirst(a)}.`,
        options: [
          "Strategic thinking",
          "Executive presence",
          "Influence without authority",
          "Building a stronger team",
          "Commercial and financial sense",
          "Speaking to the board and C-suite",
        ],
        reacts: {
          "Strategic thinking": "That’s the skill that most separates the next level from this one: less how, more why and what next.",
          "Executive presence": "Presence is mostly clarity under pressure: short answers, a clear view, calm in the room. It can be practised.",
          "Influence without authority": "Essential once your work crosses teams. It’s built one relationship at a time, and your Next Moves can help with that.",
          "Building a stronger team": "A strong team is what frees you for bigger work, and senior leaders notice who builds one.",
          "Commercial and financial sense": "Speaking in revenue and cost is how ideas get funded. Well worth building now.",
          "Speaking to the board and C-suite": "Few people get practice at this before they need it, so practising early sets you apart.",
        },
        heard: "Good one to grow. It’ll shape your daily moves.",
      },
      {
        id: "impact",
        ask: "How would you describe your leadership impact?",
        label: "Your impact",
        clause: (a) => (/^i\s/i.test(a) ? `${a.replace(/[.]$/, "")}.` : `My impact: ${lowerFirst(a)}.`),
        options: [
          "I turn around what isn’t working",
          "I build teams that outgrow me",
          "I deliver results at scale",
          "I connect the business across functions",
          "I bring clarity to complex situations",
        ],
        reacts: {
          "I turn around what isn’t working": "That’s a valuable reputation. Leaders hand the hard problems to people they trust to fix them.",
          "I build teams that outgrow me": "That’s exactly what senior leaders look for: someone who makes other people better.",
          "I deliver results at scale": "Results at scale are the strongest case for more scope. The job now is making sure the right people see them.",
          "I connect the business across functions": "That’s already an executive skill. It’s worth saying out loud more often.",
          "I bring clarity to complex situations": "Rare, and valued. Clarity is what senior leaders want most from the people around them.",
        },
        heard: "That’s a strong way to put it. It belongs in your Positioning Statement.",
      },
    ] satisfies DeeperQuestion[],
    /** Broader ones, for going deeper once the four are answered (on the way to a direction, say). */
    broader: [
      {
        // Lite experiment: Core Strengths, one of the three things Add Details covers.
        id: "strengths",
        ask: "What would you say is your core strength?",
        label: "Core strength",
        clause: (a) => `My core strength is ${lowerFirst(a)}.`,
        options: [
          "Strategic thinking",
          "Getting things done",
          "Developing people",
          "Clear communication",
          "Solving complex problems",
          "Building relationships",
        ],
        reacts: {
          "Strategic thinking": "That’s the strength the next level runs on. Your Next Moves will help you show it, not just use it.",
          "Getting things done": "A strong base. Leaders trust people who deliver; the next step is being known for the why as well as the how.",
          "Developing people": "That one travels well. Senior leaders notice who makes the people around them better.",
          "Clear communication": "Underrated and valuable. Clarity is what senior leaders want most from the people around them.",
          "Solving complex problems": "Hard problems tend to find the people who can solve them, and so do bigger roles.",
          "Building relationships": "That’s how work gets done across a company. It’s also how names get known before roles open.",
        },
        heard: "That’s a strength worth leading with.",
      },
      {
        id: "decides",
        ask: "Who decides whether you get there?",
        label: "Who decides",
        clause: (a) =>
          ({
            "My manager": "My manager makes the call.",
            "My manager’s manager": "My manager’s manager makes the call.",
            "The CEO": "The CEO makes the call.",
            "A promotion panel": "A promotion panel makes the call.",
          })[a] ?? `Who decides: ${lowerFirst(a)}.`,
        options: ["My manager", "My manager’s manager", "The CEO", "A promotion panel", "I’m not sure yet"],
        reacts: {
          "My manager": "Then your manager is the first person to bring along, and the one to keep updated.",
          "My manager’s manager": "Then being known one level up matters most. Your manager can help open that door.",
          "The CEO": "Then your work needs to reach the top table, in a sentence they’d remember.",
          "A promotion panel": "Then your case needs to be written down and easy to repeat by people who aren’t you.",
          "I’m not sure yet": "Worth finding out. Knowing who decides changes what you work on.",
        },
        heard: "Good to know who to bring along.",
      },
      {
        id: "when",
        ask: "When do you want to get there?",
        label: "By when",
        clause: (a) =>
          ({
            "Within a year": "I want to get there within a year.",
            "In one to two years": "I want to get there in one to two years.",
            "In three years or more": "I’m giving it three years or more.",
          })[a] ?? (a === "No set date" ? "" : `By when: ${lowerFirst(a)}.`),
        options: ["Within a year", "In one to two years", "In three years or more", "No set date"],
        reacts: {
          "Within a year": "A year is focused. Your moves will stay tight.",
          "In one to two years": "That leaves room to build your case properly.",
          "In three years or more": "A long view: room to build your name as well as your record.",
          "No set date": "That’s fine. Your moves work on momentum, not deadlines.",
        },
        heard: "Got it. Your moves will be paced to match.",
      },
      {
        id: "known",
        ask: "What are you known for today?",
        label: "Known for",
        clause: (a) => `Today I’m known for ${lowerFirst(a)}.`,
        options: ["Getting things done", "Fixing what’s broken", "Developing people", "Big-picture thinking", "Deep expertise"],
        reacts: {
          "Getting things done": "A strong base. The next step is being known for the why as well as the how.",
          "Fixing what’s broken": "People remember who fixed it. Let’s make sure they also know what you’d build next.",
          "Developing people": "That reputation travels. It’s one of the clearest signs of someone ready to lead more.",
          "Big-picture thinking": "That’s what the next level runs on. The work is showing it in rooms that matter.",
          "Deep expertise": "Expertise opens doors. Pairing it with a view beyond your area is what widens your scope.",
        },
        heard: "That’s a good base to build on.",
      },
    ] satisfies DeeperQuestion[],
  },
  cta: "Continue",
  /** While ExecEngine writes her north star, after Continue. */
  /** Under her statement: on to Home. */
  /** Lite experiment: under the statement, Rework to where she wants to go, and Ready to Go. */
  start: "Ready to Go",
  /** Beside it, back to where she wants to go, to rework her answers. */
  rework: "Rework",
  /** Her resume, on the page with the two questions, not asked in the conversation. */
  resume: {
    /** The library's Fill from file box, as on Presence; her files are read when she continues. */
    fill: {
      heading: "Upload (optional)",
      filledHeading: "Your files",
      updatingHeading: "Update your files",
      readingHeading: "Your files",
      body: "Upload a PDF of your resume and/or screenshots of your LinkedIn profile, whichever tells your story better. ExecEngine reads them for what you’ve already done, so your Positioning Statement and your Next Moves start from your record, not a blank page.",
      filled: (what: string) => `ExecEngine reads ${what} for your Positioning Statement. Kept in your Content Library.`,
      updatingBody: "Take out any that are out of date and add new ones.",
      noneLeft: "No files left. Save, and your Positioning Statement starts from your title.",
      choose: "Choose files",
      update: "Edit",
      updateName: "Edit your resume and screenshots",
      addAnother: "Add another",
      save: "Save",
      cancel: "Cancel",
      filesLabel: "Your files in the Content Library",
      inLibrary: "(opens in your Content Library)",
      reading: (what: string) => `Reading ${what}…`,
      remove: (name: string) => `Remove ${name}`,
    },
    label: "From your resume",
    /** What the sample resume gives: a tenure the statement uses, and three lines for the card. */
    tenure: "fourteen years in operations",
    facts: [
      "Fourteen years in operations, the last five leading teams",
      "Led a 40-person team through a merger",
      "Cut delivery times by a third across two regions",
    ],
  },
  /** Step 5, under her statement. */
  build: {
    ask: "Want ExecEngine to get started from this, or go deeper first?",
    // Lite experiment: it opens the chat, as Ask or go does elsewhere.
    deeper: "Refine It",
    edit: "Edit",
    sharpened: "That’s your Positioning Statement now. Get started with it, or keep going?",
    kept: "No change, then. Get started with it, or edit it?",
    edited: "Got it, in your words. Get started with it?",
    editLabel: "Your Positioning Statement, in your words",
    save: "Save it",
    cancel: "Cancel",
    saidDeeper: "Go deeper",
    saidEdit: "Edit it",
    saidSaved: "Saved my edit",
  },
  statement: {
    label: "Your Positioning Statement",
    editName: "Edit your Positioning Statement",
    /** Her role under the statement, as Presence shows it. */
    today: "Today",
    aspired: "Where you’re headed",
    notAdded: "Not added",
    /** Edit's fields for the two roles. */
    todayLabel: "Your role today",
    aspiredLabel: "Your aspired role",
    aspiredPlaceholder: "The role you’re working toward",
    files: "Your resume and LinkedIn",
    usesLabel: "What it does",
    uses: [
      "Steers your Next Moves: what you work on each day, and what ExecEngine brings you.",
      "Changes when you do. Edit it any time, and ExecEngine adjusts your course to match.",
    ],
  },
} as const;

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}



/** Her statement, in her voice: "I'm a director, with fourteen years in operations, and I want to
 *  take on a bigger leadership role." Without a role it starts from her record or her direction.
 *  A typed direction that starts "I want to" is not said twice. */
export function statementFor(role: string, direction: string, tenure?: string): string {
  const toward = lowerFirst(direction.trim().replace(/^i(’d|'d| would)? (want|like) to /i, "").replace(/[.]$/, ""));
  if (role) {
    // A listed role reads in lower case; her own words stay as she wrote them ("VP of Operations").
    const listed = (COPY.role.options as readonly string[]).includes(role);
    const said = listed ? lowerFirst(role) : role;
    const article = /^(a|an|the)\s/i.test(said) ? "" : /^[aeiou]/i.test(said) ? "an " : "a ";
    return `I’m ${article}${said}${tenure ? `, with ${tenure}` : ""}, and I want to ${toward}.`;
  }
  if (tenure) return `With ${tenure}, I want to ${toward}.`;
  return `I want to ${toward}.`;
}

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** `steps`: the labelled progress across the top; left off when she changes it later.
 *  `aspiredBefore`: reopened from Presence, her aspired role as Presence shows it; `suggested`
 *  when ExecEngine suggested it, so it stays a suggestion unless she changes it. */
export function NorthStar({
  frame,
  onDone,
  steps = false,
  aspiredBefore,
}: {
  frame: Frame;
  onDone: (answers: NorthStarAnswers) => void;
  steps?: boolean;
  aspiredBefore?: { role: string; suggested: boolean };
}) {
  // The two questions, open together; then the advisor's conversation.
  const [talking, setTalking] = useState(false);
  // Lite experiment: the intro, then where she is now, then where she wants to go.
  const [stage, setStage] = useState<Stage>("intro");
  /** On to the next screen; its heading takes focus, so it is read from the top. */
  const advance = (to: Stage) => {
    setStage(to);
    window.requestAnimationFrame(() => {
      if (frame.headingId) document.getElementById(frame.headingId)?.focus();
    });
  };
  // Both answers are her words in a field; the options under each only fill the field in.
  const [roleText, setRoleText] = useState("");
  const [dirText, setDirText] = useState("");
  const dirDictation = useDictation(dirText, setDirText);
  const roleDictation = useDictation(roleText, setRoleText, ONBOARDING_VOICE.role);
  // The role she aims for: only set in Edit, under her statement.
  const [aspired, setAspired] = useState("");
  // Reopened from Presence, it starts as Presence shows it. Saved data is read after the first
  // paint, so it is taken in once it arrives, unless she has set one here already.
  const aspiredTaken = useRef(false);
  useEffect(() => {
    if (aspiredTaken.current || !aspiredBefore?.role) return;
    aspiredTaken.current = true;
    setAspired(aspiredBefore.role);
  }, [aspiredBefore?.role]);
  // The directions she tapped, as many as fit, in the order she tapped them.
  const [picks, setPicks] = useState<string[]>([]);
  const [showMore, setShowMore] = useState(false);
  // Her own words, each a bubble once she presses Enter in the field, listed first.
  const [own, setOwn] = useState<string[]>([]);
  // I can't decide: go deeper opens the advisor in a drawer; its suggestion fills her direction in.
  const [agentOpen, setAgentOpen] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [deeper, setDeeper] = useState<Record<string, string[]>>({});

  const [step, setStep] = useState<Step>("gathered");
  // While ExecEngine writes her north star, between Continue and the screen.
  const [thinking, setThinking] = useState(false);
  // Lite experiment: she adds as many files as she likes, then Done; each comes back with a check.
  const [files, setFiles] = useState<string[]>([]);
  const [upload, setUpload] = useState<"adding" | "read">("adding");
  const resume = upload === "read";
  // Edit, in the Fill from file box: the list she is changing, kept only once she saves.
  const [draftFiles, setDraftFiles] = useState<string[] | null>(null);
  // Her statement once she has edited it.
  const [shaped, setShaped] = useState<string | null>(null);
  const card = useRef<HTMLElement>(null);

  // In onboarding (not when she changes it later), what she has said here is kept as she goes, and
  // put back when she returns part way.
  const client = useClient();
  const [resumed, setResumed] = useState(!steps);
  if (client && !resumed) {
    setResumed(true);
    const k = readKept()?.north as Partial<NorthKept> | undefined;
    if (k) {
      if (k.stage) setStage(k.stage);
      if (k.talking) setTalking(k.talking);
      setRoleText(k.roleText ?? "");
      setDirText(k.dirText ?? "");
      setPicks(k.picks ?? []);
      setOwn(k.own ?? []);
      setSuggested(k.suggested ?? "");
      setDeeper(k.deeper ?? {});
      // Edit is a modal now, and its drafts aren't kept: coming back, she sees her statement, not
      // an empty edit box.
      if (k.step) setStep(k.step === "editing" ? "done" : k.step);
      setFiles(k.files ?? []);
      if (k.upload) setUpload(k.upload);
      setShaped(k.shaped ?? null);
    }
  }
  useEffect(() => {
    if (!resumed || !steps) return;
    const now: NorthKept = { stage, talking, roleText, dirText, picks, own, suggested, deeper, step, files, upload, shaped };
    keep({ north: now });
  }, [resumed, steps, stage, talking, roleText, dirText, picks, own, suggested, deeper, step, files, upload, shaped]);

  const role = roleText.trim();
  const deeperCard = useRef<HTMLButtonElement>(null);
  const dirField = useRef<HTMLDivElement>(null);
  // Closed, focus goes back to the card that opened it.
  const closeAgent = useCallback(() => {
    setAgentOpen(false);
    deeperCard.current?.focus();
  }, []);
  const typed = dirText.trim();
  const direction = joinDirections([...picks, ...(typed ? [typed] : [])]);
  const source: NorthStarAnswers["source"] =
    own.some((text) => picks.includes(text)) || (typed && typed !== suggested) ? "free" : "prompted";
  /** Enter in the field: what she typed becomes a bubble of its own, chosen, and the field clears. */
  const addOwn = () => {
    if (!typed) return;
    setOwn((all) => (all.includes(typed) ? all : [typed, ...all]));
    setPicks((all) => (all.includes(typed) ? all : [...all, typed]));
    setDirText("");
  };
  const showMoreButton = useRef<HTMLButtonElement>(null);

  const landTimer = useRef<number | undefined>(undefined);
  // The north star moment ends: the screen with her north star, written fresh, and its read on it.
  const land = useCallback(() => {
    window.clearTimeout(landTimer.current);
    setThinking(false);
    setTalking(true);
    setStep("done");
  }, []);

  function handOver() {
    // While ExecEngine writes, the constellation plays in a modal over her answers, blurred behind it.
    // Written fresh each time, so after Previous an earlier edit doesn't hide what she changed.
    setShaped(null);
    setStep("gathered");
    if (reducedMotion()) return land();
    setThinking(true);
    landTimer.current = window.setTimeout(land, POSITIONING_MOMENT_MS);
  }

  /** Her first file, from the box: kept for her Library and her Positioning Statement. The
   *  picker is real, but only the name is kept. */
  function chooseFile(name: string) {
    if (draftFiles) return setDraftFiles((d) => (d && !d.includes(name) ? [...d, name] : d));
    setFiles([name]);
    setUpload("read");
    saveProfileFiles([name]);
  }
  /** Save, after Edit: with nothing left, she is back to the offer. */
  function saveFiles() {
    if (!draftFiles) return;
    setFiles(draftFiles);
    saveProfileFiles(draftFiles);
    setUpload(draftFiles.length ? "read" : "adding");
    setDraftFiles(null);
  }
  const fillStatus: FillFromFileStatus = draftFiles ? "updating" : upload === "read" && files.length ? "filled" : "empty";


  // The statement is the moment: the card comes into view and takes focus, so it is read whole.
  // Editing, the sentence's field takes focus.
  useEffect(() => {
    if (!talking || thinking) return;
    const behavior = reducedMotion() ? "auto" : "smooth";
    if (step === "editing") {
      card.current?.querySelector<HTMLElement>("textarea")?.focus();
      return;
    }
    if (step === "done") {
      card.current?.scrollIntoView({ behavior, block: "start" });
      card.current?.focus({ preventScroll: true });
    }
  }, [talking, step, thinking]);

  // Lite experiment: her record, when she added her resume, goes into her north star as it reads.
  const record = resume ? lowerFirst(COPY.resume.facts[0]) : undefined;
  const said = direction ? sharpenedFor({ role, direction, picks, typed, record }, deeper) : "";
  const statement = shaped ?? said;
  const stated = talking && !thinking && (step === "done" || step === "editing");
  // Lite experiment: Refine It is gone. Edit opens the statement in place, to change by hand.
  // Edit changes the sentence and both roles together, each field with a mic.
  const [draft, setDraft] = useState("");
  const [roleDraft, setRoleDraft] = useState("");
  const [aspiredDraft, setAspiredDraft] = useState("");
  const draftDictation = useDictation(draft, setDraft, ONBOARDING_VOICE.statement);
  const roleDraftDictation = useDictation(roleDraft, setRoleDraft, ONBOARDING_VOICE.role);
  const aspiredDictation = useDictation(aspiredDraft, setAspiredDraft, ONBOARDING_VOICE.aspired);
  function startEdit() {
    setDraft(statement);
    setRoleDraft(role);
    setAspiredDraft(aspired);
    setStep("editing");
  }
  function saveEdit() {
    const text = draft.trim();
    if (!text) return;
    setShaped(text);
    setRoleText(roleDraft.trim());
    setAspired(aspiredDraft.trim());
    aspiredTaken.current = true;
    setStep("done");
  }
  /** Rework (was Previous): back to where she wants to go, with her answers as she left them. */
  function goBack() {
    setTalking(false);
    setStep("gathered");
    advance("go");
  }

  // Her resume, optional, on the screen about where she is now.
  const resumeSection = (
    <div className="north__question north__resume" style={{ "--i": 1 } as CSSProperties}>
      <FillFromFile
        status={fillStatus}
        files={(draftFiles ?? files).map((name) => ({ name }))}
        readFrom={filesPhrase(draftFiles ?? files)}
        onChoose={chooseFile}
        onUpdate={() => setDraftFiles([...files])}
        onRemove={(name) => setDraftFiles((d) => (d ?? files).filter((f) => f !== name))}
        onSave={saveFiles}
        onCancel={() => setDraftFiles(null)}
        labels={COPY.resume.fill}
      />
    </div>
  );

  const actions = !talking
    ? {
        foot:
          stage === "intro"
            ? <StageNav label={COPY.nextNow} onNext={() => advance("now")} />
            : stage === "now"
              ? <StageNav label={COPY.nextGo} onNext={() => role && advance("go")} disabled={!role} onPrevious={() => advance("intro")} />
              : (
                  <StageNav
                    label={COPY.cta}
                    onNext={() => direction && role && handOver()}
                    disabled={!direction || !role}
                    onPrevious={() => advance("now")}
                  />
                ),
      }
    : stated && step === "done"
      ? {
          foot: (
            <StageNav
              label={COPY.start}
              onNext={() => onDone({ role, direction, source, deeper, resume, statement, aspiredRole: aspired && !(aspiredBefore?.suggested && aspired === aspiredBefore.role) ? aspired : undefined })}
              onPrevious={goBack}
              previousLabel={COPY.rework}
            />
          ),
        }
      : {};

  return (
    <>
    {/* Positioning Statement: the intro and where she is now; Your Future: where she wants to go,
        and the statement it builds. */}
    {steps ? <OnboardingSteps at={talking || stage === "go" ? 2 : 1} /> : null}
    <GuidePage
      // A new screen remounts, so its head and body fly in from the right. The key comes before
      // the spread, or React reads the children as an unkeyed list.
      key={talking ? "talking" : stage}
      {...frame}
      kicker={COPY.kicker}
      title={talking || stage === "intro" ? COPY.title : COPY[stage].title}
      // Before Continue the body copy is drawn under the map, below the headline (headFoot).
      lede={talking ? COPY.lede : undefined}
      // After Continue, no dark header; the north star's box is the screen. On web the intro is
      // wide; Where You Are, Where You Want to Go and the statement are split.
      layout={talking || stage !== "intro" ? "split" : "wide"}
      className={talking ? "north north--stated" : `north north--${stage}`}
      headFoot={
        <>
          {talking ? null : (
            <>
              <TrailMap stage={stage} done={stage === "go" && !!direction && !!role} />
              <p className="guide__lede">{stage === "intro" ? COPY.lede : COPY[stage].lede}</p>
            </>
          )}
          {talking || stage === "intro" ? (
            <ul className="north__gives list-gap--text" aria-label="What your Positioning Statement gives you">
              {COPY.planGives.map((give, index) => (
                <li key={give} style={{ "--i": index } as CSSProperties}>
                  <Disc tone="secondary" size="xs" icon={GIVES_ICONS[index]} />
                  {give}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      }
      {...actions}
    >
      {stated ? (
        // Lite experiment: her statement as Presence shows it, without Who You Are: the dark
        // card, Edit at its top right, the sentence writing itself in word by word, her role under
        // it and her files; then what it does, in the why-this band the product uses elsewhere.
        <section className="north-pos" aria-labelledby="north-statement-label" ref={card} tabIndex={-1}>
          {/* The library's Statement Card, as Presence shows it: her sentence, then her role today,
              an arrow and the role she is aiming for. Edit opens the same modal Presence uses. */}
          <StatementCard
            heading={COPY.statement.label}
            headingId="north-statement-label"
            editLabel={COPY.build.edit}
            onEdit={startEdit}
            statement={statement}
            today={role}
            headed={aspired}
            roadLabels={{
              today: COPY.statement.today,
              headed: COPY.statement.aspired,
              noToday: COPY.statement.notAdded,
              noHeaded: COPY.statement.notAdded,
            }}
          />
          <Sheet
            open={step === "editing"}
            onClose={() => setStep("done")}
            label={COPY.statement.label}
            size="modal"
            initialFocus="textarea"
            className="north-star-edit"
            returnFocusTo={() => document.querySelector<HTMLElement>(".north-star__edit")}
          >
            <CloseButton className="lite-modal__close" label={COPY.build.cancel} onClick={() => setStep("done")} />
            <h2 className="lite-modal__title">{COPY.statement.label}</h2>
            <Input
              multiline
              label={COPY.build.editLabel}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              adornment={<MicButton listening={draftDictation.listening} onToggle={draftDictation.toggle} />}
            />
            <Input
              label={COPY.statement.todayLabel}
              value={roleDraft}
              placeholder={COPY.role.placeholder}
              onChange={(event) => setRoleDraft(event.target.value)}
              adornment={<MicButton listening={roleDraftDictation.listening} onToggle={roleDraftDictation.toggle} />}
            />
            <Input
              label={COPY.statement.aspiredLabel}
              value={aspiredDraft}
              placeholder={COPY.statement.aspiredPlaceholder}
              onChange={(event) => setAspiredDraft(event.target.value)}
              adornment={<MicButton listening={aspiredDictation.listening} onToggle={aspiredDictation.toggle} />}
            />
            {/* As Presence's edit modals: the way out is a link beside the one main action, at the right. */}
            <StepActions
              className="who-box__actions who-box__actions--editor"
              secondaryLabel={COPY.build.cancel}
              onSecondary={() => setStep("done")}
              primaryLabel={COPY.build.save}
              onPrimary={saveEdit}
              primaryDisabled={!draft.trim()}
            />
          </Sheet>
          <div className="feed-card__why" style={{ "--i": 2 } as CSSProperties}>
            <b>{COPY.statement.usesLabel}</b>
            <ul>
              {COPY.statement.uses.map((use) => (
                <li key={use}>{use}</li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <PositioningMoment open={thinking} onSkip={land} returnFocusTo={() => card.current} />

      {talking || stage !== "now" ? null : (
        <div className="north__questions north__stage">
          {/* Lite experiment: her role in her own words, no options to tap. */}
          <div className="north__question" style={{ "--i": 0 } as CSSProperties}>
            <Input
              label={COPY.role.ask}
              className="north__field"
              placeholder={COPY.role.placeholder}
              value={roleText}
              onChange={(event) => setRoleText(event.target.value)}
              adornment={<MicButton listening={roleDictation.listening} onToggle={roleDictation.toggle} />}
            />
          </div>
          {resumeSection}
        </div>
      )}

      {talking || stage !== "go" ? null : (
        <div className="north__questions north__stage">
          <div className="north__question" style={{ "--i": 0 } as CSSProperties} ref={dirField}>
            <Input
              label={COPY.go.label}
              className="north__field"
              placeholder={COPY.direction.placeholder}
              value={dirText}
              onChange={(event) => setDirText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                event.preventDefault();
                addOwn();
              }}
              adornment={<MicButton listening={dirDictation.listening} onToggle={dirDictation.toggle} />}
            />
            <div className="north__suggest">
              {/* The library's choice chips: her own words first, then the suggestions; picked ones
                  turn navy, and the order she taps them is her direction. */}
              <ChipGroup
                label={COPY.direction.suggestLabel}
                labelHidden
                equalWidth
                alignStart
                options={[...own, ...(showMore ? DIRECTIONS : FIRST_DIRECTIONS).map((prompt) => prompt.label)]}
                max={own.length + DIRECTIONS.length}
                value={picks.map((text) => DIRECTIONS.find((prompt) => prompt.text === text)?.label ?? text)}
                onChange={(next) => setPicks(next.map((label) => DIRECTIONS.find((prompt) => prompt.label === label)?.text ?? label))}
              />
              {/* Show more at the left, I can't decide at the right, on one line (13 Dec). */}
              <div className="north__more-row">
                <button
                  type="button"
                  ref={showMoreButton}
                  className="link north__more"
                  aria-expanded={showMore}
                  onClick={() => setShowMore((open) => !open)}
                >
                  {showMore ? COPY.direction.fewer : COPY.direction.more}
                  <Icon name={showMore ? "chevron-up" : "chevron-down"} size={16} />
                </button>
                {/* I can't decide: go deeper opens the advisor in a drawer, as Ask or go does. */}
                <Button
                  ref={deeperCard}
                  variant="secondary"
                  size="sm"
                  className="north__decide"
                  aria-haspopup="dialog"
                  aria-expanded={agentOpen}
                  onClick={() => setAgentOpen(true)}
                >
                  {COPY.deeper.open}
                </Button>
              </div>
            </div>
          </div>

          <NorthStarAgent
            open={agentOpen}
            questions={AGENT_QUESTIONS}
            read={readFor}
            onClose={closeAgent}
            onUse={(result) => {
              setDeeper(result.answers);
              setSuggested(result.direction);
              setDirText(result.direction);
              setAgentOpen(false);
              // Use this is her answer: her Positioning Statement builds from it straight away, as
              // Continue does. Rework brings her back to the direction, filled in, to change.
              handOver();
            }}
          />

        </div>
      )}

    </GuidePage>
    </>
  );
}
