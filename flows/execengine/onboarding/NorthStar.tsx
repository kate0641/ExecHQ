"use client";

import { useCallback, useEffect, useRef, useState, type ComponentProps, type CSSProperties } from "react";
import { Input } from "@/components/form/Input";
import { GuidePage } from "@/components/onboarding/GuidePage";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import { useViewport } from "@/lib/viewport-context";
import type { StoryKind } from "../north-star";
import { DIRECTION_MORE_C3, DIRECTION_PROMPTS_C1 } from "@/mock/onboarding";
import { NorthStarAgent } from "./NorthStarAgent";
import { MOMENT_MS, NorthStarMoment } from "./NorthStarMoment";
import { NorthStarRefine } from "./NorthStarRefine";
import { readFor, sharpenedFor } from "./north-read";

/**
 * ExecEngine Lite: Your north star. The first thing she does after her account (Kate, 2 Dec):
 * where she is now and where she wants to go.
 *
 * Both questions are open on arrival (Kate, 2 Dec) and both must be answered to move on: her role
 * today, and where she wants to go, where she can tap more than one and Show more opens the rest. Go deeper opens Eric's questions on the same
 * page. Continue gathers what she said into a card and hands over to the advisor, as a
 * conversation: her story so far if she added it, then the card closes up into one sentence, her
 * statement, with what it does. Get started takes her into the Main Hub; Refine It asks the four
 * questions Presence shows (Goals, Core Strengths, Leadership Impact, Biggest Obstacles), all
 * of them skippable. Only her role and where she wants to go are required.
 */

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId" | "progress">;

/** What ExecEngine gives her, said on the first screen: the Main Hub's parts, in her terms. */
export const GIVES = ["Insights and opportunities picked for you", "Your presence, measured", "A check-in each week"] as const;
/** The icon in front of each, as bullets on this page. */
const GIVES_ICONS = ["lightbulb", "chart-bar", "calendar"] as const;

/** Where she can go: the five first, then the rest behind Show more. Not sure is left to go deeper. */
const MORE_DIRECTIONS = DIRECTION_MORE_C3.filter((prompt) => prompt.id !== "unsure");
const DIRECTIONS = [...DIRECTION_PROMPTS_C1, ...MORE_DIRECTIONS];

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
  /** Eric's questions, by id, for those she answered. */
  deeper: Record<string, string[]>;
  /** What she added of her story so far (either, both or neither), and the statement the card
   *  closed up into. */
  story: StoryKind[];
  statement: string;
}

const STORY_KINDS: StoryKind[] = ["linkedin", "resume"];
const STORY_ICONS: Record<StoryKind, "linkedin" | "document"> = { linkedin: "linkedin", resume: "document" };

/** After Continue: what she said, gathered on a card; then her statement ("editing" while she
 *  changes it by hand). */
type Step = "gathered" | "done" | "editing";

/** Erik Lite: before Continue the step is three screens, each flying in from the right. The
 *  intro draws the map (two dots, a line between them) and drops in what ExecEngine gives her;
 *  then where she is now (the left dot pulsing); then where she wants to go (the line joins
 *  the dots, the right one pulsing). */
type Stage = "intro" | "now" | "go";

/** The north star's four screens, as the step picker and the progress line count them: the three
 *  before Continue, then her statement. */
export type NorthScreen = Stage | "stated";
export const NORTH_SCREENS: { id: NorthScreen; label: string }[] = [
  { id: "intro", label: "Your north star" },
  { id: "now", label: "Where you are" },
  { id: "go", label: "Where you’re going" },
  { id: "stated", label: "Your statement" },
];
/** Filled in when the step picker jumps past a question she hasn't answered. */
const SAMPLE_ROLE = "Director of Marketing";

/** Erik Lite: on the three screens before Continue, the way on is a smaller button on the right
 *  with Previous, a text link, on the left. They sit under the content, not pinned to the foot
 *  of the screen. */
function StageNav({
  label,
  onNext,
  disabled = false,
  onPrevious,
}: {
  label: string;
  onNext: () => void;
  disabled?: boolean;
  onPrevious?: () => void;
}) {
  return (
    <div className="north-nav">
      {onPrevious ? (
        <button type="button" className="link north-nav__back" onClick={onPrevious}>
          <Icon name="chevron-left" size={16} />
          {COPY.previous}
        </button>
      ) : (
        <span />
      )}
      <Button variant="primary" size="sm" onClick={onNext} disabled={disabled}>
        {label}
        <Icon name="chevron" size={16} />
      </Button>
    </div>
  );
}

/** The map in the dark header: where she is, the line, where she is going. Decorative: each
 *  screen's title says the same thing in words. */
function NorthMap() {
  return (
    <div className="north-map" aria-hidden="true">
      <span className="north-map__dot north-map__dot--from" />
      <span className="north-map__line" />
      <span className="north-map__dot north-map__dot--to" />
    </div>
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
  kicker: "Your north star",
  title: "Where you are, and where you’re going",
  lede: "Your north star steers the guidance and insights I give you to help you get from where you are to where you want to go.",
  /** What ExecEngine gives her, as tags under the lede. */
  gives: GIVES,
  givesLabel: "What ExecEngine gives you",
  optional: "Optional",
  /** The Next buttons say where they go. */
  nextNow: "Next: Where You Are",
  nextGo: "Next: Where You’re Going",
  previous: "Previous",
  now: {
    title: "Where you are now",
    lede: "Your title is all ExecEngine needs. Your story so far helps it know you faster.",
  },
  go: {
    title: "Where do you want to go?",
    lede: "This isn’t set in stone. It can and will change. We can also help you along if you are unsure.",
    /** The field's label: the title above already asks the question. */
    label: "In your words",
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
    /** Eric's questions (2 Dec). His desired role and current title are the two above. */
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
            "Common for strong operators: being relied on can keep you where you are. ExecEngine can help you protect a little time each week for work that looks ahead.",
          "Hard to show my impact":
            "Usually the impact is there; it just isn’t written down in the terms senior leaders use. That’s very fixable.",
          "A restructure has changed the picture":
            "Restructures change who decides and what matters. That can open doors as well as close them, especially for people who move early.",
        },
        heard: "Thanks, that helps. Knowing what’s in the way tells me where to start.",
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
          "Influence without authority": "Essential once your work crosses teams. It’s built one relationship at a time, and ExecEngine can help with that.",
          "Building a stronger team": "A strong team is what frees you for bigger work, and senior leaders notice who builds one.",
          "Commercial and financial sense": "Speaking in revenue and cost is how ideas get funded. Well worth building now.",
          "Speaking to the board and C-suite": "Few people get practice at this before they need it, so practising early sets you apart.",
        },
        heard: "Good one to grow. I’ll keep it in mind for your daily moves.",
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
        heard: "That’s a strong way to put it. It belongs in your north star.",
      },
    ] satisfies DeeperQuestion[],
    /** Broader ones, for going deeper once Eric's are answered (on the way to a direction, say). */
    broader: [
      {
        // Goals, the first of the four boxes on Presence.
        id: "goals",
        ask: "What are your goals for the next year or two?",
        label: "Goals",
        clause: (a) => `I want to ${lowerFirst(a)}.`,
        options: [
          "Step into the next title",
          "Lead a bigger team",
          "Be known beyond my own team",
          "Lead a major initiative",
          "Move to another part of the company",
          "Build my name outside the company",
        ],
        reacts: {},
        heard: "Good. That gives us something clear to aim at.",
      },
      {
        // Erik Lite: Core Strengths, one of the three things Add Details covers (Erik, 2 Dec).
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
          "Strategic thinking": "That’s the strength the next level runs on. I’ll help you show it, not just use it.",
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
          "Within a year": "A year is focused. I’ll keep things tight.",
          "In one to two years": "That leaves room to build your case properly.",
          "In three years or more": "A long view: room to build your name as well as your record.",
          "No set date": "That’s fine. We’ll work on momentum, not deadlines.",
        },
        heard: "Got it. I’ll pace things to match.",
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
  /** Under her statement: into the Main Hub. */
  start: "Get started",
  /** Her story so far, optional, on the screen about where she is now: LinkedIn screenshots, her
   *  resume, or both. LinkedIn first. Once one is in, it says so; what ExecEngine read isn't shown. */
  story: {
    ask: "Add your story so far",
    why: "Your LinkedIn profile or your resume: whichever tells the best story of you and your path to date.",
    privacy: "Only you and ExecEngine see it. Your company never does.",
    remove: "Remove",
    uploaded: "Uploaded",
    /** The prototype reads nothing: choosing one "attaches" a sample. */
    kinds: {
      linkedin: {
        choose: "LinkedIn screenshots",
        note: "Several at once",
        files: ["LinkedIn profile 1.png", "LinkedIn profile 2.png", "LinkedIn profile 3.png"],
        added: "3 LinkedIn screenshots",
        reading: "Uploading your screenshots",
        done: "Your LinkedIn screenshots are uploaded.",
        removeLabel: "Remove your LinkedIn screenshots",
      },
      resume: {
        choose: "Resume",
        note: "PDF or Word",
        files: ["Resume.pdf"],
        added: "Resume.pdf",
        reading: "Uploading your resume",
        done: "Your resume is uploaded.",
        removeLabel: "Remove your resume",
      },
    },
    /** What the sample gives ExecEngine. Not shown to her; the first line goes into her statement. */
    facts: [
      "Fourteen years in operations, the last five leading teams",
      "Led a 40-person team through a merger",
      "Cut delivery times by a third across two regions",
    ],
  },
  /** Step 5, under her statement. */
  build: {
    deeper: "Refine It",
  },
  statement: {
    label: "Your north star",
    usesLabel: "What it does",
    uses: [
      "Steers what ExecEngine brings you: the insights, opportunities and guidance you see.",
      "Changes when you do. Edit it any time, and ExecEngine adjusts your course to match.",
    ],
  },
} as const;

function lowerFirst(text: string) {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** A question as the advisor asks it in the drawer. */
const asAgent = (q: DeeperQuestion) => ({
  id: q.id,
  ask: q.ask.replace(" Pick up to three.", ""),
  options: q.options,
  max: q.max,
  react: (answer: string) => q.reacts[answer] ?? q.heard,
});

/** Eric's questions, for I can't decide. */
const AGENT_QUESTIONS = COPY.deeper.questions.map(asAgent);

/** What Refine It asks about, in Presence's order: its four boxes. */
const DETAIL_TOPICS = ["goals", "strengths", "impact", "obstacle"] as const;
/** Their names on the Refine It sheet, as Presence heads its boxes. */
const REFINE_TOPICS: Record<(typeof DETAIL_TOPICS)[number], string> = {
  goals: "Goals",
  strengths: "Core Strengths",
  impact: "Leadership Impact",
  obstacle: "Biggest Obstacles",
};

/** Every question going deeper can ask, Eric's first. */
const ALL_DEEPER: DeeperQuestion[] = [...COPY.deeper.questions, ...COPY.deeper.broader];

function reducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Reading her story so far takes a little longer. */
const READ_MS = 1600;

export function NorthStar({
  frame,
  onDone,
  jump,
  onScreen,
  initial,
}: {
  frame: Frame;
  onDone: (answers: NorthStarAnswers) => void;
  /** Revisiting her north star: what she said last time, filled in. */
  initial?: Omit<NorthStarAnswers, "source">;
  /** The step picker's jump to one of the four screens; a new `n` each time. */
  jump?: { to: NorthScreen; n: number };
  /** Told the screen showing, for the progress line and the step picker. */
  onScreen?: (screen: NorthScreen) => void;
}) {
  // On the web every screen splits: navy at the left with the map and what the step is for, the
  // question at the right. What ExecEngine gives her moves to the right on the intro.
  const { viewport } = useViewport();
  const web = viewport === "web";
  // The phone shows three directions before Show more, so the screen fits above Safari's toolbar.
  const firstCount = viewport === "mobile" ? 3 : DIRECTION_PROMPTS_C1.length;
  // The two questions, open together; then the advisor's conversation.
  const [talking, setTalking] = useState(false);
  // Erik Lite: the intro, then where she is now, then where she wants to go.
  const [stage, setStage] = useState<Stage>("intro");
  /** On to the next screen; its heading takes focus, so it is read from the top. */
  const advance = (to: Stage) => {
    setStage(to);
    window.requestAnimationFrame(() => {
      if (frame.headingId) document.getElementById(frame.headingId)?.focus();
    });
  };
  // Both answers are her words in a field; the options under each only fill the field in.
  const [roleText, setRoleText] = useState(initial?.role ?? "");
  const [dirText, setDirText] = useState(initial?.direction ?? "");
  // The directions she tapped, as many as fit, in the order she tapped them.
  const [picks, setPicks] = useState<string[]>([]);
  const [showMore, setShowMore] = useState(false);
  // I can't decide: go deeper opens the advisor in a drawer; its suggestion fills her direction in.
  const [agentOpen, setAgentOpen] = useState(false);
  const [suggested, setSuggested] = useState("");
  const [deeper, setDeeper] = useState<Record<string, string[]>>({});

  const [step, setStep] = useState<Step>("gathered");
  // While ExecEngine writes her north star, between Continue and the screen.
  const [thinking, setThinking] = useState(false);
  // Her story so far: what she added (either or both), what is uploading, and what to announce.
  const [story, setStory] = useState<StoryKind[]>(initial?.story ?? []);
  const [reading, setReading] = useState<StoryKind | null>(null);
  const [storyNews, setStoryNews] = useState("");
  // Steps 5 and 6: her statement once she has gone deeper or edited it, the answers going deeper
  // gave, and the drawer that asks them (a new round each time it opens).
  // Revisiting, her statement stands as she left it until she changes where she is or is going.
  const [shaped, setShaped] = useState<string | null>(initial?.statement ?? null);
  const [sharpened, setSharpened] = useState<Record<string, string[]>>(initial?.deeper ?? {});
  const [refineOpen, setRefineOpen] = useState(false);
  // A new sheet each time it opens, starting from what she picked last time.
  const [round, setRound] = useState(0);
  const card = useRef<HTMLElement>(null);
  const deeperButton = useRef<HTMLButtonElement>(null);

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
  const source: NorthStarAnswers["source"] = !typed || typed === suggested ? "prompted" : "free";
  // The step picker's jump, taken as it arrives: questions it passes that she left empty get a
  // sample answer, so the screen it opens has what it needs.
  const [seenJump, setSeenJump] = useState(0);
  if (jump && jump.n !== seenJump) {
    setSeenJump(jump.n);
    if (jump.to !== "intro" && jump.to !== "now" && !role) setRoleText(SAMPLE_ROLE);
    if (jump.to === "stated" && !direction) setPicks([DIRECTION_PROMPTS_C1[1].text]);
    setThinking(false);
    setAgentOpen(false);
    setRefineOpen(false);
    if (jump.to === "stated") {
      setTalking(true);
      setStep("done");
    } else {
      setTalking(false);
      setStage(jump.to);
    }
  }
  const screen: NorthScreen = talking ? "stated" : stage;
  useEffect(() => {
    onScreen?.(screen);
  }, [screen, onScreen]);

  const togglePick = (text: string) => setPicks((all) => (all.includes(text) ? all.filter((t) => t !== text) : [...all, text]));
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
    if (initial && (role !== initial.role || direction !== initial.direction)) setShaped(null);
    // While ExecEngine writes, the constellation plays in a modal over her answers, blurred behind it.
    setStep("gathered");
    if (reducedMotion()) return land();
    setThinking(true);
    landTimer.current = window.setTimeout(land, MOMENT_MS);
  }

  /** A stand-in for the file picker: the prototype reads nothing, so choosing "attaches" a sample. */
  function addStory(kind: StoryKind) {
    setReading(kind);
    setStoryNews(COPY.story.kinds[kind].reading);
    const done = () => {
      setReading(null);
      setStory((all) => STORY_KINDS.filter((k) => k === kind || all.includes(k)));
      setStoryNews(COPY.story.kinds[kind].done);
      // Its tile now says it is in; focus goes to its Remove, the button in its place.
      window.requestAnimationFrame(() => document.getElementById(`north-story-${kind}`)?.focus());
    };
    if (reducedMotion()) return done();
    window.setTimeout(done, READ_MS);
  }

  function removeStory(kind: StoryKind) {
    setStory((all) => all.filter((k) => k !== kind));
    setStoryNews("");
    window.requestAnimationFrame(() => document.getElementById(`north-story-${kind}`)?.focus());
  }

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

  // Her record, when she added her story so far, goes into her north star as it reads.
  const record = story.length ? lowerFirst(COPY.story.facts[0]) : undefined;
  const said = direction ? sharpenedFor({ role, direction, picks, typed, record }, deeper) : "";
  const statement = shaped ?? said;
  const stated = talking && !thinking && (step === "done" || step === "editing");
  // Refine It asks Goals, Core Strengths, Leadership Impact and Biggest Obstacles, in Presence's
  // order, on one sheet. Each can be left blank.
  const refineQuestions = DETAIL_TOPICS.map((id) => ALL_DEEPER.find((q) => q.id === id)!).map((q) => ({
    id: q.id,
    topic: REFINE_TOPICS[q.id as (typeof DETAIL_TOPICS)[number]],
    ask: q.ask.replace(" Pick up to three.", ""),
    options: q.options,
  }));

  function openRefine() {
    setRound((n) => n + 1);
    setRefineOpen(true);
  }

  /** Her north star written fresh from everything she has said, these answers included. */
  function saveRefine(answers: Record<string, string[]>) {
    const next = { ...sharpened };
    for (const id of DETAIL_TOPICS) {
      if (answers[id]?.length) next[id] = answers[id];
      else delete next[id];
    }
    setSharpened(next);
    setShaped(sharpenedFor({ role, direction, picks, typed, record }, { ...deeper, ...next }));
    setRefineOpen(false);
    setStep("done");
  }

  // Her story so far, optional, on the screen about where she is now.
  const S = COPY.story;
  const storySection = (
    <section className="north__question north__resume" style={{ "--i": 1 } as CSSProperties} aria-labelledby="north-story-label">
      <div className="north__resume-head">
        <h2 className="field__label" id="north-story-label">
          {S.ask}
        </h2>
        <p className="field__hint">{COPY.optional}</p>
      </div>
      <p className="field__hint north__story-why" id="north-story-why">
        {S.why}
      </p>
      {/* Each way in is a tile: a button to add it, Uploading while it goes, then Uploaded with
          Remove. She can add either or both. */}
      <ul className="north__upload north__upload--two">
        {STORY_KINDS.map((kind) => {
          const K = S.kinds[kind];
          return (
            <li key={kind} className="north__story-slot">
              {story.includes(kind) ? (
                <div className="north__drop north__drop--story north__drop--added">
                  <Icon name={STORY_ICONS[kind]} />
                  <span className="north__drop-text">
                    <span className="north__drop-title">{K.added}</span>
                    <span className="north__drop-done">
                      <Icon name="check" size={16} />
                      <span className="north__drop-done-word">{S.uploaded}</span>
                    </span>
                  </span>
                  <button
                    type="button"
                    id={`north-story-${kind}`}
                    className="link north__resume-remove"
                    onClick={() => removeStory(kind)}
                    aria-label={K.removeLabel}
                  >
                    {S.remove}
                  </button>
                </div>
              ) : reading === kind ? (
                <p className="north__drop north__drop--story north__drop--reading">
                  <Icon name={STORY_ICONS[kind]} />
                  <span className="north__drop-text">
                    <span className="north__drop-title">{K.reading}</span>
                    <span aria-hidden="true" className="north__dots">
                      <span />
                      <span />
                      <span />
                    </span>
                  </span>
                </p>
              ) : (
                <button
                  type="button"
                  id={`north-story-${kind}`}
                  className="north__drop north__drop--story"
                  aria-describedby="north-story-why"
                  disabled={reading !== null}
                  onClick={() => addStory(kind)}
                >
                  <Icon name={STORY_ICONS[kind]} />
                  <span className="north__drop-text">
                    <span className="north__drop-title">{K.choose}</span>
                    <span className="north__drop-note">{K.note}</span>
                  </span>
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <output className="u-visually-hidden" aria-live="polite">
        {storyNews}
      </output>
      <p className="north__privacy">
        <Icon name="lock" size={16} />
        {S.privacy}
      </p>
    </section>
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
          primaryLabel: COPY.start,
          onPrimary: () => onDone({ role, direction, source, deeper: { ...deeper, ...sharpened }, story, statement }),
        }
      : {};

  return (
    <GuidePage
      // A new screen remounts, so its head and body fly in from the right. The key comes before
      // the spread, or React reads the children as an unkeyed list.
      key={talking ? "talking" : stage}
      {...frame}
      kicker={COPY.kicker}
      title={talking || stage === "intro" ? COPY.title : COPY[stage].title}
      // Before Continue the body copy is drawn under the map, below the headline (headFoot).
      lede={talking && !web ? COPY.lede : undefined}
      // Erik Lite: after Continue, no dark header; the north star's box is the screen.
      className={talking ? "north north--stated exec-split" : `north north--${stage} exec-split`}
      headFoot={
        <>
          {talking ? null : (
            <>
              <NorthMap />
              <p className="guide__lede">{stage === "intro" ? COPY.lede : COPY[stage].lede}</p>
            </>
          )}
          {talking && web ? (
            <>
              <NorthMap />
              <p className="guide__lede">{COPY.lede}</p>
            </>
          ) : null}
          {(talking || stage === "intro") && !web ? (
            <ul className="north__gives" aria-label={COPY.givesLabel}>
              {COPY.gives.map((give, index) => (
                <li key={give} style={{ "--i": index } as CSSProperties}>
                  <Icon name={GIVES_ICONS[index]} size={16} className="north__gives-icon" />
                  {give}
                </li>
              ))}
            </ul>
          ) : null}
        </>
      }
      {...actions}
    >
      {web && !talking && stage === "intro" ? (
        <section className="exec-gives" aria-labelledby="exec-gives-heading">
          <h2 className="exec-gives__heading" id="exec-gives-heading">
            {COPY.givesLabel}
          </h2>
          <ul className="exec-gives__list">
            {COPY.gives.map((give, index) => (
              <li key={give} className="exec-gives__item" style={{ "--i": index } as CSSProperties}>
                <span className="exec-gives__icon" aria-hidden="true">
                  <Icon name={GIVES_ICONS[index]} size={20} />
                </span>
                {give}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {stated ? (
        // The card closes up into her statement, word by word, then says what it does. A new
        // statement (deeper, or edited) builds in again; Edit it opens the sentence in place.
        <section className="north__card north__card--statement" aria-labelledby="north-statement-label" ref={card} tabIndex={-1}>
          <h2 className="north__label" id="north-statement-label">
            {COPY.statement.label}
          </h2>
          <p className="north__statement" key={statement}>
              {statement.split(" ").map((word, index) => (
                <span key={index} style={{ "--i": index } as CSSProperties}>
                  {word}{" "}
                </span>
              ))}
          </p>
          <h3 className="north__label">{COPY.statement.usesLabel}</h3>
          <ul className="north__uses">
            {COPY.statement.uses.map((use, index) => (
              <li key={use} style={{ "--i": index } as CSSProperties}>
                {use}
              </li>
            ))}
          </ul>
          {stated && step === "done" ? (
            // Erik Lite: inside the box, at its foot, centred: Refine It, the one way to add to it
            // here (Erik, 2 Dec). Get started is the button under the box.
            <div className="north__statement-actions">
              <button type="button" ref={deeperButton} className="north__deeper-link" aria-haspopup="dialog" onClick={openRefine}>
                <span className="north__deeper-spark" aria-hidden="true">
                  <Icon name="spark" size={16} />
                </span>
                {COPY.build.deeper}
              </button>
            </div>
          ) : null}
        </section>
      ) : null}

      <NorthStarMoment open={thinking} onSkip={land} returnFocusTo={() => card.current} />

      {talking || stage !== "now" ? null : (
        <div className="north__questions north__stage">
          {/* Erik Lite: her role in her own words, no options to tap. */}
          <div className="north__question" style={{ "--i": 0 } as CSSProperties}>
            <Input
              label={COPY.role.ask}
              className="north__field"
              placeholder={COPY.role.placeholder}
              value={roleText}
              onChange={(event) => setRoleText(event.target.value)}
            />
          </div>
          {storySection}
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
            />
            <fieldset className="north__suggest">
              <legend className="u-visually-hidden">{COPY.direction.suggestLabel}</legend>
              {(showMore ? DIRECTIONS : DIRECTIONS.slice(0, firstCount)).map((prompt, index) => (
                <button
                  key={prompt.id}
                  type="button"
                  className={index >= firstCount ? "choice-pill north__more-pill" : "choice-pill"}
                  aria-pressed={picks.includes(prompt.text)}
                  onClick={() => togglePick(prompt.text)}
                >
                  <span className="u-bold-hold" data-label={prompt.label}>{prompt.label}</span>
                </button>
              ))}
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
            </fieldset>
          </div>

          {/* I can't decide: go deeper opens the advisor in a drawer, as Ask or go does. */}
          <button
            type="button"
            ref={deeperCard}
            className="north__deeper-card"
            style={{ "--i": 1 } as CSSProperties}
            aria-haspopup="dialog"
            aria-expanded={agentOpen}
            onClick={() => setAgentOpen(true)}
          >
            <span className="north__deeper-text">
              <span className="north__deeper-title">{COPY.deeper.open}</span>
              <span className="north__deeper-note">{COPY.deeper.note}</span>
            </span>
            <Icon name="chevron" className="north__deeper-chevron" />
          </button>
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
              // Her direction is filled in: focus goes to it, so she can read or change it.
              window.requestAnimationFrame(() => dirField.current?.querySelector("input")?.focus());
            }}
          />

        </div>
      )}

      {talking ? (
        <>
          {/* Refine It: four questions on a sheet from the foot of the screen. */}
          <NorthStarRefine
            key={`refine-${round}`}
            open={refineOpen}
            questions={refineQuestions}
            initial={sharpened}
            onClose={() => setRefineOpen(false)}
            onSave={saveRefine}
            returnFocusTo={() => card.current}
          />
        </>
      ) : null}
    </GuidePage>
  );
}
