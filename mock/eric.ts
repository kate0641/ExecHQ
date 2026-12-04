import type { IconName } from "@/components/primitives/Icon";
import type { DraftSection } from "@/mock/playbook";

/**
 * Eric's 12/2 direction for the desktop Playbook: the page becomes ExecEngine's home on web, with
 * five sections as tabs down the left. The words here are stand-ins written for Maya Chen (see
 * `mock/account.ts`) until Eric's own content arrives.
 */

export type EricTabId = "presence" | "advisor" | "insights" | "library" | "profile";

export const ERIC_TABS: readonly { id: EricTabId; label: string; icon: IconName; detail: string }[] = [
  { id: "insights", label: "Insights & Opportunities", icon: "lightbulb", detail: "Matched to your goals" },
  { id: "presence", label: "Presence & Signal Data", icon: "trend-up", detail: "Where you stand" },
  { id: "advisor", label: "Growth Advisor", icon: "spark", detail: "Pitches and Sparks" },
  { id: "library", label: "Content Library", icon: "folder", detail: "Everything you’ve made" },
  { id: "profile", label: "Profile", icon: "person", detail: "You and your settings" },
];

export const ERIC_COPY = {
  tabsLabel: "ExecEngine",
  closeRail: "Close the menu",
  openRail: "Open the menu",
  /** A tab whose content has not been given yet. */
  comingNext: (tab: string) => `${tab} comes next. Its content is on its way.`,
  /** On the phone and tablet, until those versions are designed (Kate 3 Dec). */
  notYet: {
    heading: "Main Hub",
    body: (size: string) => `The ${size} version of the Main Hub is still to design. For now it’s on the web layout.`,
    show: "Show it on web",
  },
};

/** The Presence & Signal Data tab: who she is and where she is heading, in her own words. */
export const PRESENCE_PROFILE = {
  goals: {
    heading: "Goals",
    items: [
      "Lead a team of my own within the next year",
      "Be the person the business asks about campaign performance",
      "Be known outside the company for how AdTech campaigns are measured",
    ],
  },
  aspiredRole: {
    heading: "Aspired Role",
    role: "VP of Marketing",
    detail: "Leading the campaigns and growth teams, with a seat in the quarterly planning room.",
  },
  strengths: {
    heading: "Core Strengths",
    items: ["Setting strategy", "Getting people aligned", "Turning results around"],
  },
  impact: {
    heading: "Leadership Impact",
    items: [
      "Grew qualified pipeline 40% in a year by moving spend to the channels that worked",
      "Brought brand, demand and sales onto one campaign calendar across three regions",
      "Mentored two campaign managers into senior roles",
    ],
  },
  obstacles: {
    heading: "Biggest Obstacles",
    items: [
      "My work is seen as execution, not strategy",
      "Few people outside my team know what I have delivered",
      "Little time to write or speak while running live campaigns",
    ],
  },
} as const;

/**
 * The sample's results as proof points: the figure first, what it was, and the strength it proves.
 * Keyed by the result as she wrote it, so an edited one reads as she wrote it.
 */
export const PROOF_POINTS: Record<string, { figure: string; what: string; proves: string }> = {
  "Grew qualified pipeline 40% in a year by moving spend to the channels that worked": {
    figure: "+40%",
    what: "Qualified pipeline in a year, by moving spend to the channels that worked",
    proves: "Turning results around",
  },
  "Brought brand, demand and sales onto one campaign calendar across three regions": {
    figure: "3 regions",
    what: "Brand, demand and sales on one campaign calendar",
    proves: "Setting strategy",
  },
  "Mentored two campaign managers into senior roles": {
    figure: "2 people",
    what: "Campaign managers mentored into senior roles",
    proves: "Getting people aligned",
  },
};

export type SignalSourceId = "linkedin" | "podcast" | "speaking" | "writing" | "events" | "press";

/**
 * Her six signals, in Eric's order: what she has put out there, as counts she keeps up to date
 * herself. No targets and no score; ExecEngine's read says what to do next. Where her Signal
 * Picture already holds a number the sample uses it; Events attended is new and lives here.
 */
export const SIGNAL_SOURCES: readonly {
  id: SignalSourceId;
  label: string;
  /** In a sentence: "post on LinkedIn". */
  doMore: string;
  /** Used when her Signal Picture has no number for it. */
  fallback: number;
  /** The button under ExecEngine's read when it suggests this one, and where it goes. */
  action: string;
  /** For someone who came through onboarding, where ExecEngine knows nothing of her field yet. */
  plain?: { doMore: string; action: string };
  goTo: { tab: "advisor"; target?: PitchTarget; from?: string } | { tab: "insights"; kind?: OpportunityKind };
}[] = [
  { id: "linkedin", label: "LinkedIn followers", doMore: "post more on LinkedIn", fallback: 1240, action: "Write a LinkedIn post", goTo: { tab: "advisor", target: "LinkedIn post" } },
  { id: "podcast", label: "Podcast interviews", doMore: "get onto a podcast or two", fallback: 1, action: "Pitch a podcast", goTo: { tab: "advisor", target: "Shows" } },
  { id: "speaking", label: "Speaking opportunities", doMore: "take more speaking slots", fallback: 1, action: "Pitch a talk", goTo: { tab: "advisor", target: "Stages" } },
  { id: "writing", label: "Blogs", doMore: "publish more of your own writing", fallback: 4, action: "Write a post", goTo: { tab: "advisor", target: "LinkedIn post" } },
  { id: "events", label: "Events attended", doMore: "attend more events focused on AdTech", fallback: 2, action: "Find an AdTech event", plain: { doMore: "attend more events in your field", action: "Find an event" }, goTo: { tab: "insights", kind: "event" } },
  { id: "press", label: "Press", doMore: "get quoted in the trade press", fallback: 2, action: "Pitch the trade press", goTo: { tab: "advisor", target: "Press" } },
];

/**
 * What ExecEngine reads from each upload in onboarding, as her starting numbers: LinkedIn
 * screenshots give her followers and her posts; her resume gives her talks, podcasts and press.
 * Events attended is never in either, so she always adds it herself.
 */
export const STORY_SIGNALS: Record<"linkedin" | "resume", Partial<Record<SignalSourceId, number>>> = {
  linkedin: { linkedin: 860, writing: 3 },
  resume: { speaking: 2, podcast: 1, press: 1 },
};

/**
 * Words in her goals (or her direction) that tie a signal to where she wants to go, so ExecEngine's
 * read puts it first when it hasn't moved.
 */
export const GOAL_SIGNALS: Record<SignalSourceId, RegExp> = {
  linkedin: /\b(known|visib|brand|reputation|profile|following|audience|linkedin)/i,
  podcast: /\bpodcast/i,
  speaking: /\b(speak|talk|keynote|stage|panel|present)/i,
  writing: /\b(writ|blog|article|publish|posts?\b|thought leader)/i,
  events: /\b(network|event|conference|meetup|community)/i,
  press: /\b(press|media|quoted|journalist)/i,
};

const and = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}` : (items[0] ?? "");

export const SIGNAL_DATA_COPY = {
  heading: "Signal Data",
  assessmentLabel: "ExecEngine’s read",
  /** The sample's goal, which the read ties itself to. */
  goal: "Be known outside the company for how AdTech campaigns are measured",
  /** What the advice leads with: her goal, or where she is going if she skipped Goals. */
  lead: (about: "goal" | "direction", said: string) =>
    about === "goal" ? `For your goal, “${said}”` : `For where you’re going, “${said}”`,
  advice: (lead: string, first: string, second: string) => `${lead}, your next steps are to ${first} and ${second}.`,
  /** Why those two, when it is that they haven't moved. */
  stillAll: (labels: string[]) =>
    labels.length > 1 ? `Neither ${labels[0]} nor ${labels[1]} has moved since you started.` : `${labels[0]} hasn’t moved since you started.`,
  /** Good-job callouts: right after she saves a gain, or for what has grown since she started. */
  goodJob: "Good work.",
  justGrew: (gains: { label: string; by: string; now: string }[]) =>
    gains.length === 1
      ? `${gains[0].label} went up by ${gains[0].by}, to ${gains[0].now}.`
      : `${and(gains.map((g) => `${g.label} went up by ${g.by}`))}.`,
  grewSince: (labels: string[], more: number) =>
    `${and(more ? [...labels, `${more} more`] : labels)} ${labels.length + more > 1 ? "are" : "is"} up since you started.`,
  /** A signal she hasn't added: the read asks for it, with a button that opens the form. */
  missing: (labels: string[]) => `Add your ${and(labels)} too, so ExecEngine sees the whole picture.`,
  addMissing: "Add your numbers",
  needs: "Add a few of your numbers and ExecEngine will say where your effort counts most.",
  /** A win she logged elsewhere that her signals don't show yet. */
  winLabel: "To add to your signals",
  winPitch: (name: string, when: string, signal: string) => `You said ${name} landed ${when}. Add it to ${signal}?`,
  winPost: (name: string, when: string) => `You published ${name} ${when}. Add it to Blogs?`,
  /** The Signal Picture at the head of Where you stand, as on Home. */
  picture: "Your Signal Picture",
  start: "Start",
  now: "Now",
  /** Nothing added yet (her first visit): what adding her numbers will do for her. */
  pictureEmpty:
    "Add where you stand today: your LinkedIn followers, podcasts, talks, writing, events and press. ExecEngine tracks how each one grows from here and tells you where your effort counts most.",
  pictureExample: "A rough number is fine, even zero.",
  /** Not added yet, in the Now column. */
  noNumber: "Not added",
  /** Before a win on the strip, and before what went up when she saves a gain. */
  winKicker: "Nice one!",
  goodKicker: "Good work.",
  grewSource: "Your numbers",
  dismissGood: (text: string) => `Dismiss: ${text}`,
  /** The read, as one next move: what to do, and why, tied to her goal. */
  nextLabel: "A next move",
  nextWhy: (about: "goal" | "direction", said: string, still?: string) =>
    `${about === "goal" ? "It moves your goal" : "It moves you toward where you’re going"}: “${said.replace(/[.!?]$/, "")}”.${still ? ` ${still} hasn’t moved since you started.` : ""}`,
  addIt: "Add it",
  addItName: (signal: string) => `Add it to ${signal}`,
  notNow: "Not now",
  notNowName: (signal: string) => `Not now: don’t add it to ${signal}`,
};

/**
 * Presence & Signal Data, laid out side by side (option B, Kate 2 Dec): Who you are at the left, a box
 * each, every one with Edit and Go deeper; Where you stand at the right.
 */
export const PRESENCE_LAYOUT_COPY = {
  who: "Who you are",
  where: "Where you stand",
  since: (date: string) => `Since ${date}`,
  direction: "Your north star",
  aspiredRole: "Aspired role",
  /** Her role today, under her north star. */
  today: "Today",
  todayField: "Your role today",
  /** No role today on file: what stands at the start of her road. */
  noToday: "Add your role today",
  /** The role she is aiming for, at the far end of the road. */
  headed: "Where you’re headed",
  /** Under the road: her newest win since she started, else a signal that grew, else the day she started. */
  latest: "Latest step:",
  latestPitch: (name: string, when: string) => `${name.charAt(0).toUpperCase()}${name.slice(1)} landed ${when}.`,
  latestPost: (name: string, when: string) => `You published ${name} ${when}.`,
  latestGrew: (signal: string, by: string, date: string) => `Your ${signal.toLowerCase()} grew by ${by} since ${date}.`,
  latestStart: (date: string) => `You started with ExecEngine on ${date}.`,
  /** The north star's edit modal. */
  editLede: "Where you are now, and the role you’re working toward.",
  statement: "In a sentence, what you want",
  /** An aspired role ExecEngine suggested from her role today, until she changes it. */
  suggested: "Suggested from your role today. Edit it if it’s not right.",
  /** No aspired role: ExecEngine couldn't suggest one from her title. */
  noAspired: "Add the role you’re aiming for, so ExecEngine knows what to work toward.",
  edit: "Edit",
  editName: (box: string) => `Edit ${box}`,
  save: "Save",
  cancel: "Cancel",
  perLine: "One per line",
  roleDetail: "What the role means to you",
  /** A box she left empty, in onboarding or since: why it is worth filling in, and a way to. */
  /** A card she left empty, in onboarding or since: what filling it in will do for her, an
   *  example in her terms, and the button that adds it. The why is also the modal's lede. */
  empty: {
    goals: {
      why: "Tell ExecEngine what you want from the next year or two. It picks insights and opportunities that move you toward it.",
      example: "For example: Be known outside the company for how campaigns are measured.",
      add: "Add your goals",
    },
    strengths: {
      why: "Name what you’re best at. ExecEngine leads your pitches and posts with it, so it becomes what people know you for.",
      example: "For example: Turning results around.",
      add: "Add your strengths",
    },
    impact: {
      why: "Add results you’ve led, with numbers where you have them. ExecEngine quotes them as the proof in every pitch, proposal and post it drafts for you.",
      example: "For example: Grew qualified pipeline 40% in a year.",
      add: "Add your impact",
    },
    obstacles: {
      why: "Say what’s in your way right now. ExecEngine starts there: your next move and the advisor’s coaching aim at it first.",
      example: "For example: Few people outside my team know what I’ve delivered.",
      add: "Add your obstacles",
    },
  },
  /** Under Core Strengths. */
  strengthsSub: "Your pitches lead with these.",
  /** A proof point's strength. */
  proves: "Proves",
  deeper: "Go deeper",
  deeperName: (box: string) => `Go deeper on ${box}`,
  signals: "Your signals",
  /** Her number has gone up since she started. */
  grew: (by: string) => `+${by} since start`,
  notAdded: "Not added yet",
  /** One form for all six. */
  update: "Update your numbers",
  updateLead: "Your numbers as of today, counting everything so far.",
  updated: "Your signals are updated.",
};

/** A conversation with ExecEngine about one of her boxes; the same shape as Lite's AgentTopic. */
interface BoxTopic {
  label: string;
  opening: readonly string[];
  replies: readonly { label: string; answer: readonly string[] }[];
  typed: readonly string[];
}

const TYPED = [
  "Good question. In the full product ExecEngine answers in its own words, from what you’ve told it and your plan.",
  "For now, try one of the questions below.",
];

export type WhoBoxId = "direction" | "goals" | "strengths" | "impact" | "obstacles";

export const WHO_TOPICS: Record<WhoBoxId, BoxTopic> = {
  direction: {
    label: "ExecEngine: your north star",
    opening: [
      "You want to take on a bigger leadership role, and the role you named is VP of Marketing: the campaigns and growth teams, with a seat in quarterly planning.",
      "That’s a clear destination. What would you like to look at?",
    ],
    replies: [
      {
        label: "Is VP of Marketing the right next step?",
        answer: [
          "It fits what you’ve told me: you already set strategy and turn results around, which is most of that job.",
          "The gap is visibility. A VP is chosen by people who have seen their thinking, not only their results.",
        ],
      },
      {
        label: "How far away is it?",
        answer: [
          "Further in how you’re seen than in what you can do. Your obstacles are about being read as execution.",
          "Owning a planning conversation or two this year would close more of the distance than another strong quarter.",
        ],
      },
      {
        label: "Should I sharpen how I say it?",
        answer: [
          "Try naming the problem you want to own, not only the title: “lead marketing so every campaign can show what it earned.”",
          "Use Edit on this box to change it, and your plan and Sparks follow.",
        ],
      },
    ],
    typed: TYPED,
  },
  goals: {
    label: "ExecEngine: your goals",
    opening: [
      "You’ve set three goals: a team of your own within a year, being the person asked about campaign performance, and being known outside the company for AdTech measurement.",
      "They build on each other. Where would you like to start?",
    ],
    replies: [
      {
        label: "Which goal matters most right now?",
        answer: [
          "Being the person asked about campaign performance. It’s inside your reach this quarter, and it makes the other two easier.",
          "A team tends to follow being the one people already go to.",
        ],
      },
      {
        label: "Are these too broad?",
        answer: [
          "The third one is. “Known outside the company” is easier to act on with a number: two talks and a podcast by summer, say.",
          "Your Signal Data already counts toward that, so a number makes it easier to see progress.",
        ],
      },
      {
        label: "What’s missing?",
        answer: [
          "A goal about who backs you. Most moves to VP have a sponsor who argued for them in the room.",
          "You might add one: “Have a senior leader who would put my name forward.”",
        ],
      },
    ],
    typed: TYPED,
  },
  strengths: {
    label: "ExecEngine: your core strengths",
    opening: [
      "You named setting strategy, getting people aligned and turning results around.",
      "Those are leadership strengths, which is useful, because your obstacles say you’re seen for execution. What would you like to know?",
    ],
    replies: [
      {
        label: "How do I show these, not just say them?",
        answer: [
          "Tie each to one result people remember. Turning results around: the 40% pipeline year.",
          "Then use that pairing everywhere: your LinkedIn summary, your talk bio, the way you open in planning.",
        ],
      },
      {
        label: "Which one sets me apart?",
        answer: [
          "Getting people aligned. Bringing brand, demand and sales onto one calendar across three regions is rare, and it’s what a VP spends their week on.",
        ],
      },
      {
        label: "Is there one I’m underselling?",
        answer: [
          "Measurement. Your goals are about it, but it isn’t on your list. If it’s how you want to be known, name it as a strength.",
        ],
      },
    ],
    typed: TYPED,
  },
  impact: {
    label: "ExecEngine: your leadership impact",
    opening: [
      "Three results: pipeline up 40% in a year, one campaign calendar across three regions, and two managers mentored into senior roles.",
      "Strong material. What would you like to do with it?",
    ],
    replies: [
      {
        label: "Which result should I lead with?",
        answer: [
          "The pipeline result for anyone senior: it has a number and it’s about money.",
          "The mentoring result for anyone weighing you for a team of your own.",
        ],
      },
      {
        label: "Who knows about these?",
        answer: [
          "You said few people outside your team do. That’s the gap your Signal Data is measuring.",
          "A short LinkedIn post on how the 40% happened would reach more people than a review cycle.",
        ],
      },
      {
        label: "How do I make them sound strategic?",
        answer: [
          "Say the decision before the result: “I moved spend to the channels that worked, and pipeline grew 40%.”",
          "The decision is the strategy. The number proves it.",
        ],
      },
    ],
    typed: TYPED,
  },
  obstacles: {
    label: "ExecEngine: your biggest obstacles",
    opening: [
      "You named three: being seen as execution rather than strategy, few people knowing what you delivered, and little time to write or speak.",
      "The first two are the same problem from two sides. What would you like to look at?",
    ],
    replies: [
      {
        label: "Where do I start?",
        answer: [
          "With visibility. Being known for your results is what turns “execution” into “strategy” in other people’s heads.",
          "One speaking slot this quarter would move more than anything else on your list.",
        ],
      },
      {
        label: "I really don’t have time",
        answer: [
          "Then reuse what you already make. The deck from your last campaign review is most of a talk abstract.",
          "The Pitch Builder can turn it into one in a few minutes.",
        ],
      },
      {
        label: "Is there an obstacle I haven’t named?",
        answer: [
          "Possibly who decides. If the person who signs off promotions hasn’t seen your thinking, results alone may not carry it.",
        ],
      },
    ],
    typed: TYPED,
  },
};

/* --- Growth Advisor: the Pitch Builder and Sparks --- */

export type PitchTarget = "LinkedIn post" | "Stages" | "Shows" | "Press";

export const PITCH_TARGETS: readonly PitchTarget[] = ["LinkedIn post", "Stages", "Shows", "Press"];

export const PITCH_BUILDER = {
  heading: "Pitch Builder",
  lead: "Say what you want to say. ExecEngine writes the rest from what it knows about you.",
  target: { label: "Where is it going?", details: { "LinkedIn post": "A post to your network", Stages: "A talk or panel", Shows: "A podcast or show", Press: "A journalist or outlet" } as Record<PitchTarget, string> },
  /** Post or pitch: a post needs only her point; a pitch also needs who it is for. */
  mode: { label: "What are you making?", post: "Write a post", pitch: "Pitch yourself" },
  /** Who a pitch is for: her own words, or an example to start from. An opportunity she
   *  taps on Insights arrives here already chosen. */
  who: {
    label: "Who’s it for?",
    hint: "Name the event, show or person, or start from an example.",
    placeholder: "e.g. The Planning Leaders Conference",
    missing: "Say who it’s for.",
    examples: "Or start from one of these",
    own: "Someone else",
    pitchingFor: "Pitching for",
    change: "Change",
    changeRest: " who it’s for",
    kinds: { event: "A talk", podcast: "A guest spot", article: "A column" } as Record<OpportunityKind, string>,
  },
  /** Starting points for her point: each starts the sentence and she finishes it. */
  prompts: { label: "Or start from one of these", own: "In my own words" },
  /** The end of every draft: copy it, keep it, or go back a version. */
  finish: {
    copy: "Copy",
    copied: "Copied.",
    save: "Save to Content Library",
    savedButton: "Saved",
    saved: "Saved to your Content Library, under Pitches or Posts.",
    back: (n: number) => `Back to version ${n}`,
  },
  /** A reply post opened from an article on Insights: what it answers. */
  forLabel: "Replying to",
  forTo: (who: string) => `To ${who}`,
  forFilled: "ExecEngine set this up from the article and what it knows about you. Add your point.",
  forDraft: (name: string, to: string) => `For ${name} · ${to}`,
  perspective: {
    label: "What’s your point?",
    hint: "One or two sentences, in your own words: what you believe that others might not.",
    fromSpark: (title: string) => `One or two sentences, in your own words. From your Spark: ${title.charAt(0).toLowerCase()}${title.slice(1)}.`,
    placeholder: "e.g. Most AdTech dashboards measure what’s easy to count, not what moves the business.",
    missing: "Add your point, so the draft sounds like you.",
  },
  /** What the draft leans on from Who you are, shown before it is written: she can swap the story
   *  and take out the result or the audience (option 1, Kate 3 Dec). */
  drawOn: {
    label: "ExecEngine will draw on",
    story: (title: string) => `Your story: ${title}`,
    swap: "Swap",
    swapRest: " story",
    /** The result each story is built on. */
    result: (theme: string) => THEME_RESULTS[theme] ?? "+40% qualified pipeline",
    // Lower case mid-sentence, unless the first word is a name like AdTech.
    audience: (who: string) => `For ${/^[A-Z][a-z]+[A-Z]/.test(who) ? who : who.charAt(0).toLowerCase() + who.slice(1)}`,
    remove: (what: string) => `Don’t use ${what}`,
  },
  theme: { label: "Theme", options: ["Measuring what campaigns really do", "Where AdTech is heading", "Leading through change", "Building a team from within", "Lessons from a turnaround"] },
  tone: { label: "Tone", options: ["Plain", "Confident", "Bold", "Warm", "Personal"] },
  format: {
    label: "Format",
    first: "Choose where it’s going first",
    options: {
      "LinkedIn post": ["Short post", "Story", "Lessons list", "Question to my network"],
      Stages: ["Talk abstract", "Panel pitch", "Workshop"],
      Shows: ["Guest pitch", "Episode idea", "Talking points"],
      Press: ["Expert comment", "Op-ed pitch", "Data story"],
    } as Record<PitchTarget, readonly string[]>,
  },
  audience: { label: "Target audience", options: ["Marketing leaders", "AdTech peers", "Senior executives", "Event and show hosts", "Journalists", "People early in their careers"] },
  choose: "Choose one",
  build: "Write my draft",
  rebuild: "Rewrite from these",
  /** The draft's side before it is written: a ring that fills as she gives the two things it needs. */
  waiting: {
    label: "Your draft",
    where: "Who it’s for",
    perspective: "Your point",
    /** The ring's name for a screen reader. */
    progress: (done: number, of: number, left: readonly string[]) =>
      done === of ? `Ready to write your draft.` : `${done} of ${of} given. Still to give: ${left.join(", ").toLowerCase()}.`,
  },
  writing: "Writing your draft…",
  /** What the draft drew on, under it. */
  usedLabel: "Written from",
  usedPoint: "Your point",
  missingChoices: "Choose where it’s going.",
  /** Under the draft: each one rewrites it at once. */
  shape: { tone: "Tone", format: "Format", rewritten: (what: string) => `Rewritten: ${what}` },
  draftLabel: "Your draft",
  feedback: {
    label: "What should change?",
    quick: "Quick changes",
    options: ["Shorter", "More personal", "Add a number", "Stronger close"],
    note: "Tell ExecEngine in your words",
    placeholder: "e.g. Lead with the dashboard story",
    revise: "Revise the draft",
    typedNote: (note: string) => `Noted: “${note}”. In the full product ExecEngine rewrites from your note; here, the quick changes show how it works.`,
  },
  version: (n: number) => (n === 1 ? "First draft" : `Version ${n}`),
  changed: (what: string) => `Changed: ${what}`,
  startOver: "Start over",
};

export interface PitchInputs {
  target: PitchTarget;
  theme: string;
  tone: string;
  format: string;
  audience: string;
  perspective: string;
  /** The opportunity it is for, when she came from one: a show's pitch names the show. */
  outlet?: string;
  /** False when she took her results out: the draft names only her role. */
  proof?: boolean;
}

/** The result in her profile each story rests on. */
const THEME_RESULTS: Record<string, string> = {
  "Measuring what campaigns really do": "+40% qualified pipeline",
  "Where AdTech is heading": "+40% qualified pipeline",
  "Leading through change": "One calendar, three regions",
  "Building a team from within": "2 people promoted",
  "Lessons from a turnaround": "+40% qualified pipeline",
};

/** Starting points for "What's your point?": each starts the sentence and she finishes it. The story
 *  it suggests is the one in her profile closest to that kind of point. */
export const POINT_PROMPTS: readonly { id: string; label: string; text: string; theme: string }[] = [
  { id: "get-wrong", label: "What people get wrong", text: "Most people in my field get this wrong: ", theme: "Measuring what campaigns really do" },
  { id: "hard-lesson", label: "A lesson learned the hard way", text: "The hardest lesson I’ve learned is ", theme: "Lessons from a turnaround" },
  { id: "heading", label: "Where things are heading", text: "In two years, my industry will ", theme: "Where AdTech is heading" },
  { id: "differently", label: "What I’d do differently", text: "If I started again, I would ", theme: "Leading through change" },
];

/** Who a pitch is for, as examples to start from: each fills the box. */
export const WHO_EXAMPLES: readonly { id: string; label: string; text: string; format?: string }[] = [
  { id: "conference", label: "A conference talk", text: "The organisers of a marketing conference" },
  { id: "panel", label: "An industry panel", text: "The host of an industry panel", format: "Panel pitch" },
  { id: "podcast", label: "A podcast", text: "The host of a business podcast" },
  { id: "journalist", label: "A trade journalist", text: "A journalist who covers my industry" },
];

/** What kind of pitch she is writing, from who she says it is for. */
export const pitchKind = (who: string): PitchTarget =>
  /podcast|show|episode|radio|interview/i.test(who)
    ? "Shows"
    : /journalist|editor|reporter|press|magazine|newspaper|publication|column|outlet|newsletter/i.test(who)
      ? "Press"
      : "Stages";

/** Who it is for, mid-sentence: "For the organisers of…", but "For Planning Leaders…". */
export const forWho = (who: string) => `For ${/^(The|A|An) /.test(who) ? who.charAt(0).toLowerCase() + who.slice(1) : who}`;

/** Who a piece is for when nothing else says, by where it is going. */
export const DEFAULT_AUDIENCE: Record<PitchTarget, string> = {
  "LinkedIn post": "Marketing leaders",
  Stages: "Event and show hosts",
  Shows: "Event and show hosts",
  Press: "Journalists",
};

/** The story a theme tells, as the builder names it. */
export const themeTitle = (theme: string) => THEMES[theme]?.title ?? theme;

/**
 * What ExecEngine knows about her that a draft can draw on, by theme: a story from her own work, the
 * lesson in it, and a title. In the product the advisor writes the piece from her profile, her
 * perspective and her choices, as a writer would, never by filling a template (Kate 3 Dec); these
 * stand in for what it would write, so the prototype reads like a finished piece.
 */
const THEMES: Record<string, { topic: string; story: string; lesson: string; lessons: readonly [string, string]; title: string; takeaways: readonly string[]; question: string }> = {
  "Measuring what campaigns really do": {
    topic: "how campaigns are measured",
    story:
      "Two years ago our weekly campaign dashboard had forty-one numbers on it. When I asked which of them had changed a decision that quarter, nobody could name one. We cut it to six, every one tied to qualified pipeline, and moved spend to the channels that were actually working. Qualified pipeline grew 40% in a year.",
    lesson: "A number earns its place on the dashboard only if someone would act differently when it moves.",
    lessons: ["Cut the numbers nobody acts on. The ones left get read.", "Report to the CFO in pipeline, not clicks, and the budget conversation gets shorter."],
    title: "Fewer numbers, better decisions",
    takeaways: [
      "How to tell the numbers that drive decisions from the ones that only fill a slide",
      "A simple test for cutting a dashboard down without losing the story",
      "How to report to a CFO in plain words, and keep the budget",
    ],
    question: "Which number on your dashboard would you miss least?",
  },
  "Where AdTech is heading": {
    topic: "where AdTech is heading",
    story:
      "Every quarter brings a new tool that promises to fix attribution. Running campaigns across three regions, I’ve watched the same pattern repeat: the tools change, but the questions the business asks don’t. What did this spend do, and what should we do next?",
    lesson: "The next few years belong to the teams that can explain their numbers in plain words, whatever the tool.",
    lessons: ["The tools change every quarter. The questions the business asks don’t.", "Before you sign the next platform contract, ask what decision it will change."],
    title: "AdTech after the hype",
    takeaways: [
      "Which of this year’s promises will still matter in three years",
      "Why the questions the business asks are steadier than the tools",
      "What to look for before you sign the next platform contract",
    ],
    question: "Which AdTech promise are you most sceptical of right now?",
  },
  "Leading through change": {
    topic: "leading a team through change",
    story:
      "When we brought brand, demand and sales onto one campaign calendar across three regions, the calendar was the easy part. The hard part was getting three teams who had always been measured differently to agree on what a good quarter looked like.",
    lesson: "Change sticks when people can see their own work in the new way of doing things.",
    lessons: ["Agree what a good quarter looks like before you change how the work is done.", "Leave something alone for a quarter. Not everything has to move at once."],
    title: "One calendar, three regions",
    takeaways: [
      "How to get teams measured differently to agree on what good looks like",
      "What to change first, and what to leave alone for a quarter",
      "How to tell when a change has actually stuck",
    ],
    question: "What made the last big change on your team stick, or not?",
  },
  "Building a team from within": {
    topic: "growing leaders from inside a team",
    story:
      "Two of the campaign managers I mentored now lead teams of their own. Neither was the obvious pick when we started. Both were the people who kept asking why a campaign had worked, not just whether it had.",
    lesson: "The people who will lead next are usually already in the room. The job is to hand them real decisions early.",
    lessons: ["The best signal isn’t the best result. It’s the person who keeps asking why it worked.", "Back their first decision in public, even when you’d have made a different one."],
    title: "Growing leaders from inside your team",
    takeaways: [
      "How to spot the people ready for more before they ask",
      "Which decisions to hand over first, and how to back them up",
      "Why the best questions are a better signal than the best results",
    ],
    question: "Who gave you your first real decision, and what did it teach you?",
  },
  "Lessons from a turnaround": {
    topic: "turning a team around",
    story:
      "When I took over the campaigns team, results had been flat for three quarters and confidence was lower than that. We stopped half our programmes, put the budget behind the few that were working, and reported honestly on both.",
    lesson: "A turnaround starts the day someone says out loud what isn’t working.",
    lessons: ["Stopping half the work was harder than starting anything new, and it mattered more.", "Honest reporting buys you more time, not less."],
    title: "What a turnaround taught me about honest reporting",
    takeaways: [
      "How to decide what to stop when everything feels important",
      "Why honest reporting buys you more time, not less",
      "The first ninety days of a turnaround, week by week",
    ],
    question: "What’s one thing your team should stop doing this quarter?",
  },
};

/** Who it is for, as a line written to them. */
const AUDIENCES: Record<string, string> = {
  "Marketing leaders": "If you lead a marketing team, you’ve probably felt this too.",
  "AdTech peers": "Anyone who works in AdTech will recognise this.",
  "Senior executives": "For anyone running a business, this matters more than it looks.",
  "Event and show hosts": "It’s a conversation your audience is already having.",
  Journalists: "It’s a part of the story most coverage misses.",
  "People early in their careers": "If you’re early in your career, it’s the lesson I wish I’d learned sooner.",
};

/** How it opens and closes, by tone. */
const TONES: Record<string, { open: string; close: string }> = {
  Plain: { open: "", close: "Happy to share more." },
  Confident: { open: "I’ve seen this play out enough times to be sure of it. ", close: "I’d welcome the chance to make the case." },
  Bold: { open: "Most of our industry has this backwards. ", close: "It’s time we said it plainly." },
  Warm: { open: "Something I keep coming back to: ", close: "I’d love to hear how it looks from where you sit." },
  Personal: { open: "This one is personal. ", close: "It changed how I lead, and I hope it’s useful to you." },
};

/** Her perspective as a sentence of its own: her words, finished with a full stop. */
const said = (perspective: string) => {
  const t = perspective.trim().replace(/[.!?]*$/, ".");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/**
 * A full draft from her choices, her perspective and her profile (the story and lesson for the theme,
 * her role and results). Her perspective is the argument the piece makes, set in its own sentence,
 * not a blank in someone else's. Stand-in for what the advisor writes.
 */
export function pitchDraft(i: PitchInputs): { title: string; paragraphs: string[] } {
  const draft = writePitch(i);
  const open = (TONES[i.tone] ?? TONES.Plain).open;
  if (!open.endsWith(": ")) return draft;
  // An opener that ends in a colon runs on into the sentence after it, in lower case ("I" stays).
  const runOn = (p: string) => {
    if (!p.startsWith(open)) return p;
    const rest = p.slice(open.length);
    return /^I\b|^I’/.test(rest) ? p : open + rest.charAt(0).toLowerCase() + rest.slice(1);
  };
  return { ...draft, paragraphs: draft.paragraphs.map(runOn) };
}

function writePitch(i: PitchInputs): { title: string; paragraphs: string[] } {
  const th = THEMES[i.theme] ?? THEMES["Measuring what campaigns really do"];
  const tone = TONES[i.tone] ?? TONES.Plain;
  const reader = AUDIENCES[i.audience] ?? "";
  const view = said(i.perspective);
  const me =
    i.proof === false
      ? "I lead campaigns across three regions."
      : "I lead campaigns across three regions. In the last year that meant growing qualified pipeline 40%, bringing brand, demand and sales onto one calendar, and mentoring two managers into senior roles.";
  switch (i.target) {
    case "LinkedIn post": {
      if (i.format === "Lessons list")
        return {
          title: `${th.title}: three lessons`,
          paragraphs: [
            `${tone.open}${view}`,
            `Three things I’ve learned about ${th.topic}, running campaigns across three regions:`,
            `1. ${th.lesson}`,
            `2. ${th.lessons[0]}`,
            `3. ${th.lessons[1]}`,
            `${reader} ${th.question}`.trim(),
          ],
        };
      if (i.format === "Question to my network")
        return {
          title: th.question,
          paragraphs: [`${tone.open}${view}`, th.story, `${reader} So I’m curious: ${th.question.charAt(0).toLowerCase()}${th.question.slice(1)}`.trim()],
        };
      return {
        title: th.title,
        paragraphs: i.format === "Short post"
          ? [`${tone.open}${view}`, th.lesson, `${reader} ${th.question}`.trim()]
          : [`${tone.open}${th.story}`, `It taught me something I now say often: ${view.charAt(0).toLowerCase()}${view.slice(1)}`, th.lesson, `${reader} ${th.question}`.trim()],
      };
    }
    case "Stages":
      return {
        title: `“${th.title}”: ${i.format === "Panel pitch" ? "a panel proposal" : i.format === "Workshop" ? "a workshop proposal" : "a talk abstract"}`,
        paragraphs: [
          `${tone.open}${view} ${i.format === "Workshop" ? "In this hands-on session" : i.format === "Panel pitch" ? "On this panel" : "In this talk"}, I’ll make that case from the inside.`,
          th.story,
          `${reader} ${i.format === "Workshop" ? "People will work through their own examples and leave with:" : "People will leave with:"}`.trim(),
          ...th.takeaways.map((t) => `• ${t}`),
          `About me: ${me} ${tone.close}`,
        ],
      };
    case "Shows":
      return {
        title: i.format === "Talking points" ? `Talking points: ${th.title}` : `Guest pitch: ${th.title}`,
        paragraphs: [
          `${tone.open}I’d love to come on ${i.outlet ?? "the show"} to talk about ${th.topic}. ${reader}`.trim(),
          `${view} Here’s where that comes from: ${th.story.charAt(0).toLowerCase()}${th.story.slice(1)}`,
          i.format === "Episode idea" ? `An episode on this could cover:` : `Three questions we could start from:`,
          ...th.takeaways.map((t) => `• ${t}`),
          `${me} ${tone.close}`,
        ],
      };
    case "Press":
      return {
        title: i.format === "Op-ed pitch" ? `Op-ed pitch: ${th.title}` : i.format === "Data story" ? `Data story: ${th.title}` : `Comment on ${th.topic}`,
        paragraphs: [
          `${tone.open}If you’re covering ${th.topic}, I can offer ${i.format === "Expert comment" ? "a comment" : i.format === "Data story" ? "the numbers behind one team’s change" : "an op-ed"} from the campaign side. ${reader}`.trim(),
          i.format === "Expert comment" ? `“${view} ${th.lesson}”` : `The argument: ${view} ${th.lesson}`,
          th.story,
          `${me} I can turn a quote around the same day.`,
        ],
      };
  }
}

/** The quick changes, applied to a draft's paragraphs. */
export function revise(paragraphs: string[], change: string): string[] {
  switch (change) {
    case "Shorter":
      return paragraphs.length > 2 ? [paragraphs[0], paragraphs[paragraphs.length - 1]] : paragraphs;
    case "More personal":
      return [`I learned this the hard way. ${paragraphs[0]}`, ...paragraphs.slice(1)];
    case "Add a number":
      return [paragraphs[0], "In the first quarter alone, cost per qualified lead fell by a quarter.", ...paragraphs.slice(1)];
    case "Stronger close":
      return [...paragraphs.slice(0, -1), "If this is on your agenda, let’s talk."];
    default:
      return paragraphs;
  }
}

/** Sparks: ideas only she could write, from her own results. Build this fills in the Pitch Builder. */
export const SPARKS_COPY = {
  label: "Your Spark",
  studioLead: "Start from your Spark, or build your own.",
  builtOn: "Built on",
  opener: "It could open",
  build: "Build this",
  buildName: (title: string) => `Build this: ${title}`,
  dismiss: (title: string) => `Not now: ${title}`,
};

/**
 * One Spark at a time (option 2, Kate 3 Dec): each is built on one of her results and says which goal it
 * moves, or which obstacle it answers, with the first line already written. No targets, and no
 * builder words on the card. Pitches for a real event, show or outlet start from the opportunity on
 * Insights instead. The first is the one shown; the others open from elsewhere by id.
 */
export const SPARK_IDEAS: readonly {
  id: string;
  target: PitchTarget;
  /** What it is, in her words. */
  kind: string;
  title: string;
  why: string;
  builtOn: string;
  moves: { label: string; text: string };
  opener: string;
  theme: string;
  format: string;
}[] = [
  {
    id: "dashboard-post",
    target: "LinkedIn post",
    kind: "A LinkedIn post",
    title: "Post the dashboard you stopped using",
    why: "Your next move on Presence is to post more on LinkedIn. This is the story that shows strategy, not just delivery: you cut the numbers nobody acted on, and pipeline went up.",
    builtOn: "+40% qualified pipeline",
    moves: { label: "Moves you to", text: "Known for how AdTech campaigns are measured" },
    opener: "We stopped reporting click-through rate last spring. Qualified pipeline went up 40% anyway.",
    theme: "Measuring what campaigns really do",
    format: "Story",
  },
  {
    id: "one-calendar-talk",
    target: "Stages",
    kind: "A talk you could give",
    title: "How three regions got onto one calendar",
    why: "Speaking is your lowest signal, and this is the work people outside your team haven’t seen. It’s a leadership story more than a campaign one.",
    builtOn: "One calendar, three regions",
    moves: { label: "Answers", text: "“My work is seen as execution, not strategy”" },
    opener: "The calendar was the easy part. Getting three teams to agree on what a good quarter looked like was the job.",
    theme: "Leading through change",
    format: "Talk abstract",
  },
  {
    id: "two-managers-post",
    target: "LinkedIn post",
    kind: "A LinkedIn post",
    title: "The two managers who now run their own teams",
    why: "Leading a team of your own starts with being seen to grow people. Two promotions are proof most people never post about.",
    builtOn: "2 people promoted",
    moves: { label: "Moves you to", text: "Lead a team of my own within the next year" },
    opener: "Neither of them was the obvious pick. Both kept asking why a campaign worked, not just whether it did.",
    theme: "Building a team from within",
    format: "Story",
  },
];

/* --- Insights & Opportunities: like the Briefing, plus opportunities matched to her goals --- */

export const INSIGHTS_COPY = {
  articles: {
    heading: "Articles from your sources",
    lead: "From the sources you chose, matched to your interests.",
    sources: "Your sources",
    more: "Read them in the Briefing",
  },
  opportunities: {
    heading: "Opportunities matched to your goals",
    lead: "Picked for where you want to go, with how relevant each is and what it’s worth to you.",
    tabs: "Kinds of opportunity",
    all: "All",
    kinds: { event: "Events and conferences", podcast: "Podcasts", article: "Articles and posts" } as Record<OpportunityKind, string>,
    relevance: "Relevance",
    match: (n: number) => `${n}% match`,
    value: "Value to you",
    why: "Why it fits",
    date: "When",
    where: "Where",
    deadline: "Deadline",
    contact: "Key contact",
    source: "Source",
  },
  /** The tab as a feed, like the Briefing (option A, Kate 2 Dec). */
  feed: {
    /** What she is meant to do here and how the feed works, under the heading (Kate 3 Dec). */
    how: "Matched to where you’re heading. Pitch an opportunity or read an insight. Everything here is today’s, and new picks arrive every morning, so save what you want to come back to: reads go to your Content Library, anything with a deadline to Your deadlines. Start a draft for one with a deadline and it goes there too.",
    feedLabel: "Today’s reads and opportunities",
    readKind: (minutes: number) => `Read · ${minutes} min`,
    /** The line under the name is one link, to the thing itself, saying what she'd do there and
     *  where (Kate 3 Dec): Read it on Marlow Management Review, Listen on marketingleaders.example. */
    linkTo: {
      Stages: (where: string) => `See the event on ${where}`,
      Shows: (where: string) => `Listen on ${where}`,
      "LinkedIn post": (where: string) => `Read the post on ${where}`,
      Press: (where: string) => `See it on ${where}`,
    } as Record<PitchTarget, (where: string) => string>,
    readOn: (publisher: string) => `Read it on ${publisher}`,
    newTab: " (opens in a new tab)",
    whyFits: "Why it fits",
    /** What she'd do with it, on its picture (Kate 3 Dec): the action, not the format. */
    doTag: { Stages: "Speak", Shows: "Be a guest", "LinkedIn post": "Write a reply", Press: "Get in the press" } as Record<PitchTarget, string>,
    facts: { when: "When", where: "Where", contact: "Key contact", deadline: "Deadline", show: "The show", listeners: "Who listens", by: "Posted by", comments: "Comments", live: "How live it is", useFor: "Useful for" },
    /** A read's one fact, as one line (option A, Kate 3 Dec). */
    helpsWith: (what: string) => `Useful for ${what.charAt(0).toLowerCase()}${what.slice(1)}`,
    /** A read's one button: the Growth Advisor on what it means for her (K2, Kate 3 Dec). */
    talk: "Talk it through",
    talkName: (title: string) => `Talk it through with the Growth Advisor: ${title}`,
    save: "Save to Library",
    saved: "In your Library",
    saveName: (title: string) => `Save to Library: ${title}`,
    /** The one button says what ExecEngine does: a draft is waiting in the Growth Advisor (W2, Kate 3 Dec). */
    pitch: { Stages: "Draft my proposal", Shows: "Draft my guest pitch", "LinkedIn post": "Draft my reply", Press: "Draft my pitch" } as Record<PitchTarget, string>,
    pitchName: (action: string, title: string) => `${action}: ${title}`,
    /** How well it fits her, in words not a number (option C, Kate 3 Dec). */
    matchWord: (n: number) => (n >= 85 ? "Strong match" : n >= 70 ? "Good match" : "Worth a look"),
    /** Time left to pitch, from the dock's today to its deadline. */
    left: (days: number) => (days < 14 ? `${days} day${days === 1 ? "" : "s"} left` : `${Math.floor(days / 7)} weeks left`),
    /** The deadline as a fact line: Due Fri 15 Jan · 14 weeks left (Kate 3 Dec). */
    dueOn: (day: string) => `Due ${day}`,
    dueToday: "Due today",
    /** Saving an opportunity with a deadline puts it on her deadlines, not in the Library (Kate 3 Dec). */
    saveDeadline: "Save to Your deadlines",
    onDeadlines: "On your deadlines",
    saveDeadlineName: (title: string) => `Save to Your deadlines: ${title}`,
    deadlines: "Your deadlines",
    deadlinesEmpty: "Save an opportunity with a deadline and it shows here.",
    done: "Done",
    remove: (title: string) => `Remove ${title} from your deadlines`,
    /** In the strip, one she started a draft for opens the draft (Kate 3 Dec). */
    draftStarted: "Draft started",
    continueDraft: "Continue my draft",
    deadlineCard: (title: string) => `${title}, from your deadlines`,
  },
};

export type OpportunityKind = "event" | "podcast" | "article";

/** A read's card (M3 and D2, Kate 3 Dec): what it gets her and why it fits as one sentence, and
 *  where it helps her. A read without one shows its reason, and no Useful for. */
export const READ_FIT: Record<string, { fit: string; useFor: string }> = {
  "planning-season": { fit: "You lead planning, and this shows how the Q1 review hands out new scope before a role is posted.", useFor: "Your Q1 planning review" },
  "widen-a-remit": { fit: "You want to lead a team; this is how the people who decide that think about it.", useFor: "Your conversation with your manager about scope" },
  "passed-over": { fit: "You want to be seen as a leader, not only the person who delivers. This is how that changes.", useFor: "Your next one-to-one with your manager" },
};

/** Each publication's own web site, for a read's Visit site. Stand-ins, like the publications. */
export const PUBLISHER_SITES: Record<string, string> = {
  marlow: "https://marlowreview.example",
  calder: "https://calderquarterly.example",
  ridgeline: "https://ridgelinejournal.example",
  kestrel: "https://kestrelnotes.example",
  halden: "https://haldendaily.example",
  arden: "https://ardenfinancial.example",
  thornbury: "https://thornburyreport.example",
  grayson: "https://graysonweekly.example",
  fieldwork: "https://fieldworkmarketing.example",
  brandline: "https://brandline.example",
  tessel: "https://tesselmedia.example",
  oakmont: "https://oakmontcmo.example",
};

export interface Opportunity {
  id: string;
  kind: OpportunityKind;
  name: string;
  description: string;
  /** 0 to 100: how closely it matches her goals. */
  relevance: number;
  /** What it is worth to her, in a phrase. */
  value: string;
  why: string;
  /** What it gets her and why it fits, as one sentence: the card's green box (M3, Kate 3 Dec). */
  fit: string;
  /** Where the link goes, when not the site's own address: a publication, or LinkedIn. */
  from?: string;
  /** A podcast: how often and how long, and who listens (P1, Kate 3 Dec). */
  show?: { cadence: string; listeners: string };
  /** A post to reply to: who posted and when, the comments, and how long it stays live (R1, Kate 3 Dec). */
  post?: { by: string; posted: string; comments: string; commenters: string; live: string; replyBy: string };
  date?: string;
  where?: string;
  deadline?: string;
  source?: string;
  contact: { person?: string; route: string };
  /** Its own web page, opened from Visit site. */
  site: string;
  /** The deadline as a date, for sorting and the Deadlines coming up list. */
  dueOn?: string;
  /** Where Pitch this takes her in the Pitch Builder. */
  pitch: PitchTarget;
}

/**
 * How the Pitch Builder starts for each opportunity, when she drafts from it: its theme, tone,
 * format and audience, and a question for her perspective that names it. She only adds her
 * perspective; she can change any choice.
 */
export const OPPORTUNITY_BRIEFS: Record<string, { theme: string; tone: string; format: string; audience: string; ask: string }> = {
  "adtech-measurement-forum": { theme: "Measuring what campaigns really do", tone: "Confident", format: "Talk abstract", audience: "AdTech peers", ask: "What should the Forum’s audience stop measuring, or start?" },
  "commercial-strategy-summit": { theme: "Leading through change", tone: "Confident", format: "Talk abstract", audience: "Senior executives", ask: "What did one calendar across three regions change about how the business plans?" },
  "planning-leaders-conference": { theme: "Lessons from a turnaround", tone: "Plain", format: "Talk abstract", audience: "Marketing leaders", ask: "What made the one calendar work where earlier attempts didn’t?" },
  "marketing-leaders-podcast": { theme: "Lessons from a turnaround", tone: "Warm", format: "Guest pitch", audience: "Event and show hosts", ask: "What’s the one story you’d want its listeners to remember you for?" },
  "signal-and-noise": { theme: "Where AdTech is heading", tone: "Bold", format: "Guest pitch", audience: "Event and show hosts", ask: "What do people who run campaigns know about paid media that tool sellers don’t?" },
  "scope-and-scale": { theme: "Building a team from within", tone: "Personal", format: "Episode idea", audience: "Event and show hosts", ask: "What changed for you moving from running campaigns to leading people?" },
  "attribution-is-broken": { theme: "Measuring what campaigns really do", tone: "Confident", format: "Short post", audience: "Marketing leaders", ask: "Where do you agree with Sam Ruiz, and where would you go further?" },
  "commercial-leader-quarterly": { theme: "Building a team from within", tone: "Confident", format: "Op-ed pitch", audience: "Journalists", ask: "What do you know about running a commercial team that its readers would argue with?" },
  "cmo-letter-roundup": { theme: "Measuring what campaigns really do", tone: "Plain", format: "Expert comment", audience: "Journalists", ask: "In a sentence or two, how do you tell whether a campaign worked?" },
};

/** Stand-ins, named after the outlets the Pitch Builder already knows where they overlap. */
export const OPPORTUNITIES: readonly Opportunity[] = [
  {
    id: "adtech-measurement-forum",
    kind: "event",
    name: "AdTech Measurement Forum",
    description: "A one-day forum for marketing and AdTech leaders on how campaigns are measured, with a call for short practitioner talks.",
    relevance: 94,
    value: "A stage in front of the exact audience your goal names",
    why: "It is about campaign measurement, the thing you want to be known for.",
    fit: "A stage on campaign measurement, the thing you want to be known for, in front of the audience your goal names.",
    date: "Thu 18 March 2027",
    where: "New York",
    deadline: "Talk proposals due Fri 15 January 2027",
    contact: { person: "Lena Ortiz, programme lead", route: "speakers@adtechforum.example" },
    dueOn: "2027-01-15",
    site: "https://adtechforum.example",
    pitch: "Stages",
  },
  {
    id: "commercial-strategy-summit",
    kind: "event",
    name: "The Commercial Strategy Summit",
    description: "Two days for commercial and marketing leaders. Its planning and operations track takes 30-minute talks.",
    relevance: 86,
    value: "Puts you in a room with leaders two levels above you",
    why: "Its planning track is the work you lead across three regions.",
    fit: "Its planning track is the work you lead across three regions, and the room is leaders two levels above you.",
    date: "Tue 27 – Wed 28 April 2027",
    where: "Chicago",
    deadline: "Call for proposals closes Mon 1 February 2027",
    contact: { route: "Call for proposals form, commercialstrategysummit.example/speak" },
    dueOn: "2027-02-01",
    site: "https://commercialstrategysummit.example",
    pitch: "Stages",
  },
  {
    id: "planning-leaders-conference",
    kind: "event",
    name: "The Planning Leaders Conference",
    description: "Practitioner talks on planning that changed how a business runs. No consultants on stage.",
    relevance: 71,
    value: "An easier first stage: it wants people doing the work",
    why: "Your one-calendar story across brand, demand and sales is the kind of talk it books.",
    fit: "An easier first stage that wants people doing the work, and your one-calendar story is the kind of talk it books.",
    date: "Wed 9 June 2027",
    where: "Online",
    deadline: "Proposals reviewed each quarter; next review Wed 31 March 2027",
    contact: { route: "speakers@planningleaders.example" },
    dueOn: "2027-03-31",
    site: "https://planningleaders.example",
    pitch: "Stages",
  },
  {
    id: "marketing-leaders-podcast",
    kind: "podcast",
    name: "The Marketing Leaders podcast",
    description: "Weekly 40-minute conversations with marketing leaders on planning, budgets and building teams.",
    relevance: 90,
    value: "Its listeners are the marketing leaders your direction names",
    why: "Two more interviews would complete your podcast goal, and it books guests with a clear angle.",
    fit: "Its listeners are the leaders your direction names, and two more interviews complete your podcast goal.",
    contact: { person: "Priya Shah, guest producer", route: "Guest form, marketingleaders.example/guests" },
    show: { cadence: "Weekly, about 40 minutes", listeners: "Marketing and growth leaders" },
    site: "https://marketingleaders.example",
    pitch: "Shows",
  },
  {
    id: "signal-and-noise",
    kind: "podcast",
    name: "Signal & Noise",
    description: "An AdTech show on what works and what doesn’t in paid media, with one practitioner guest an episode.",
    relevance: 84,
    value: "Builds your name inside AdTech, not only marketing",
    why: "Its last season asked listeners for more guests who run campaigns, not sell tools.",
    fit: "It wants guests who run campaigns, not sell tools, and it builds your name inside AdTech, not only marketing.",
    contact: { person: "Marcus Bell, host", route: "guests@signalandnoise.example" },
    show: { cadence: "Every two weeks, about 50 minutes", listeners: "AdTech and paid media leads" },
    site: "https://signalandnoise.example",
    pitch: "Shows",
  },
  {
    id: "scope-and-scale",
    kind: "podcast",
    name: "Scope & Scale",
    description: "Weekly interviews with operators about how work gets divided up as teams grow.",
    relevance: 64,
    value: "Practice for longer interviews, with a friendly audience",
    why: "Your move from running campaigns to leading a team is its usual story.",
    fit: "Your move from running campaigns to leading a team is its usual story: practice for longer interviews, with a friendly audience.",
    contact: { route: "bookings@scopeandscale.example" },
    show: { cadence: "Weekly, about 30 minutes", listeners: "Operators moving into leading teams" },
    site: "https://scopeandscale.example",
    pitch: "Shows",
  },
  {
    id: "attribution-is-broken",
    kind: "article",
    name: "“Attribution is broken. Here’s what to measure instead.”",
    description: "A widely shared post arguing that most campaign dashboards report activity, not results. The comments are full of marketing leaders.",
    relevance: 92,
    value: "A conversation to join where your view stands out",
    why: "It is your perspective, said by someone else. A reply post puts your name next to it.",
    fit: "Someone else is making your argument. A reply puts your name next to it, where your view stands out.",
    from: "LinkedIn",
    post: { by: "Sam Ruiz, Head of Growth", posted: "Thu 1 October", comments: "214 comments", commenters: "about 40 from marketing leaders", live: "Still being discussed", replyBy: "best to reply this week" },
    contact: { person: "Sam Ruiz, Head of Growth", route: "On LinkedIn" },
    site: "https://linkedin.example/posts/sam-ruiz-attribution-is-broken",
    pitch: "LinkedIn post",
  },
  {
    id: "commercial-leader-quarterly",
    kind: "article",
    name: "Commercial Leader Quarterly: opinion column",
    description: "First-person pieces on running commercial teams, about 700 words. Read by senior commercial leaders.",
    relevance: 80,
    value: "Press for your Signal Data, and a byline execs read",
    why: "Your pipeline turnaround is the kind of first-person lesson it runs.",
    fit: "Your pipeline turnaround is the first-person lesson it runs, and a byline here is one senior leaders read.",
    source: "Commercial Leader Quarterly",
    from: "Commercial Leader Quarterly",
    contact: { person: "Dana Okafor, opinion editor", route: "opinion@commercialleader.example" },
    site: "https://commercialleader.example/opinion",
    pitch: "Press",
  },
  {
    id: "cmo-letter-roundup",
    kind: "article",
    name: "The Oakmont CMO Letter: reader roundup on measurement",
    description: "A monthly roundup that quotes readers on one question. February’s is how teams prove a campaign worked.",
    relevance: 73,
    value: "A quick quote in front of CMOs",
    why: "A two-line answer could be your first press mention this year.",
    fit: "A two-line answer could be your first press mention this year, quoted in front of CMOs.",
    source: "The Oakmont CMO Letter",
    from: "The Oakmont CMO Letter",
    deadline: "Answers in by Fri 29 January 2027",
    contact: { route: "letters@oakmontcmo.example" },
    dueOn: "2027-01-29",
    site: "https://oakmontcmo.example/roundup",
    pitch: "Press",
  },
];

/* --- Profile: her stated profile, then the Profile page without the Daily Briefing --- */

/** Profile as a settings list (option A, Kate 2 Dec). Who she is lives on Presence; this is her
 *  account and settings, four groups of rows. Words shared with the Profile page come from PROFILE_COPY. */
export const PROFILE_TAB_COPY = {
  lead: "Your account and your settings.",
  pointer: {
    heading: "Who you are lives on Presence",
    body: "Your north star, goals, strengths, impact and obstacles, with Edit on each.",
    go: "Go to Presence",
  },
  account: { heading: "Your account", name: "Name", email: "Email", title: "Current title", noTitle: "Not added", editName: "Edit your account" },
  email: { heading: "Email" },
  org: {
    heading: "Your organization",
    membership: "Membership",
    joined: (date: string) => `Joined ${date}`,
    sees: "What it sees",
    private: "What stays private",
  },
  accessCode: {
    label: "Access code",
    /** Only the last four show: the code is the program's, not hers to pass on. */
    masked: (last4: string) => `•••• •••• ${last4}`,
    last4Name: (last4: string) => `ending ${last4}`,
    from: "It linked your account to the program when you signed up.",
  },
  data: {
    heading: "Your data",
    download: "Download your data",
    downloadBody: "Everything you’ve made and everything you told ExecEngine happened, as a PDF.",
    downloadButton: "Download",
    signOutBody: "On this browser.",
    deleteBody: "Removes your plan and everything you’ve made.",
    deleteButton: "Delete",
  },
};

/** The code she signed up with: Maya's, from her program. Stand-in. */
export const ACCESS_CODE = { last4: "7Q2K" };

/** Content Library as a reading pane (option C, Kate 2 Dec): the list at the left, the one she chose
 *  in full at the right, with its next step. */
/** One section of a written-out sample, paragraph by paragraph or as a list. */
const piece = (id: string, heading: string | undefined, lines: readonly string[], list = false): DraftSection => ({
  id,
  heading,
  list,
  segments: lines.map((text, i) => ({ text: list || i === lines.length - 1 ? text : `${text}\n\n`, by: "exechq" as const })),
});

/**
 * Maya's samples in the Content Library, written out in full in her voice from her profile: her
 * results, the planning workstream, her goal. Finished pieces she could send today, not the old
 * builders' templates with blanks to fill (the "Mad Lib" drafts, weekly status 3 Dec).
 */
export const LIBRARY_DRAFTS: Record<string, readonly DraftSection[]> = {
  "check-in-brief": [
    piece("objective", "What I want from Thursday", [
      "Leave the check-in with the Q1 planning workstream agreed as mine, and a date to tell the wider team.",
    ]),
    piece("context", "Where things stand", [
      "Planning has had no clear owner since the reorganisation. Marketing, sales and product each run their own calendar, and the gaps show up as late launches and budget moved at the last minute.",
      "I already brought brand, demand and sales onto one campaign calendar across three regions. Planning is the same problem one level up.",
    ]),
    piece("messages", "What I’ll say", [
      "I want to lead the planning workstream for Q1, across marketing, sales and product.",
      "I’ve done this at campaign level, and it worked: one calendar, three regions, no double-booked launches since.",
      "It frees you from refereeing between the three teams every quarter.",
    ], true),
    piece("evidence", "What backs it up", [
      "Qualified pipeline up 40% in a year, by moving spend to the channels that worked.",
      "The shared calendar is still running two quarters on, without me chasing it.",
      "Two campaign managers I mentored now run senior programmes, so my team won’t stall while I take this on.",
    ], true),
    piece("questions", "What they may ask, and my answer", [
      "What does this take from the campaigns? About a day a week. My two senior managers already run the weekly calendar.",
      "Why now, and not next quarter? Q1 budgets are set in six weeks. After that we’re planning around decisions already made.",
      "Who else is affected? Sales and product leads. I’ve spoken to both and they’d rather have one owner than none.",
    ], true),
    piece("opening", "How I’ll open", [
      "Thanks for the time. I’d like to use most of it on one thing: I want to take on the Q1 planning workstream, and I’d like to leave today knowing whether you’ll back me.",
    ]),
    piece("follow-up", "Follow-up, the same afternoon", [
      "Thanks for today. To confirm what we agreed: I’ll lead the Q1 planning workstream, starting with a kick-off with sales and product leads next week. I’ll send you a one-page plan by Friday.",
    ]),
  ],
  "post-planning": [
    piece("post", undefined, [
      "Three regions taught me that the plan is where scope gets decided.",
      "For years marketing joined planning late. The targets were set, the launch dates were fixed, and our job was to make it work. So we did, region by region, with three calendars that never quite agreed.",
      "When we put brand, demand and sales on one calendar, the surprise wasn’t that launches stopped colliding. It was how many arguments about budget disappeared, because everyone could see the trade-off before it was made.",
      "This year I’m leading our planning workstream across marketing, sales and product. My one rule so far: whoever has to deliver the plan sits in the room when it’s written.",
      "How does it work where you are? Who’s in the room when your plan gets written?",
    ]),
    piece("openings", "Other ways to open", [
      "Marketing usually hears about the plan after it’s written. That’s the problem.",
      "The most useful meeting I sat in this year had no slides, just one calendar.",
      "If you want a say in scope, get into the room where the plan is written.",
    ], true),
    piece("next", "When to post it", [
      "A weekday morning works best for this audience. Reply to comments the same day, in your own words. ExecEngine will ask how it landed in a week.",
    ]),
  ],
  pitch: [
    piece("subjects", "Subject lines", [
      "Marketing’s part of the Q1 planning review",
      "I’d like to lead marketing into Q1 planning",
    ], true),
    piece("pitch", "Email to the review’s sponsor", [
      "Hi,",
      "I’d like to lead marketing’s part of the Q1 planning review.",
      "Over the last year I brought brand, demand and sales onto one campaign calendar across three regions, and grew qualified pipeline 40% by moving spend to the channels that worked. Most of what made that possible was agreeing the plan before the quarter started, not during it.",
      "Q1 is the first quarter where marketing, sales and product plan together, so it’s the right moment to bring that approach to the review. I’d take on marketing’s inputs, line them up with sales and product, and come to the review with one view rather than three.",
      "I can send a one-page outline this week. Would twenty minutes before the end of the month work to talk it through?",
      "Thanks,\nMaya",
    ]),
    piece("follow-up", "Follow-up, if you hear nothing in a week", [
      "Hi, a quick follow-up on leading marketing’s part of the Q1 planning review. I’ve attached the one-page outline so you can see what I have in mind. Happy to talk whenever suits you before budgets close.",
    ]),
  ],
  story: [
    piece("story", undefined, [
      "I run campaigns across three regions, and for most of my career that has meant making other people’s plans work.",
      "Over the last year I’ve started shaping the plan instead. I brought brand, demand and sales onto one calendar, grew qualified pipeline 40% by moving spend to the channels that worked, and mentored two campaign managers into senior roles.",
      "What I want next is to lead a team of my own, and to be the person the business asks when it wants to know what a campaign really did. I’m ready for decisions that set direction, not only the ones that deliver it.",
    ]),
    piece("short", "In one line, for an introduction", [
      "I lead campaigns across three regions, and I’m moving from running the plan to shaping it.",
    ]),
  ],
  "podcast-pitch": [
    piece("subjects", "Subject lines", [
      "Guest idea: turning regional campaigns into one marketing plan",
      "Three regions, one calendar: a story for your listeners",
    ], true),
    piece("pitch", "Pitch", [
      "Hi,",
      "I’d love to come on the Marketing Leaders podcast to talk about turning regional campaigns into one marketing plan.",
      "Most marketing teams I know run three or four calendars that never quite agree. We did too, until we put brand, demand and sales across three regions on one. Launches stopped colliding, but the bigger change was that budget arguments happened before the quarter instead of during it. Qualified pipeline grew 40% that year.",
      "An episode could cover what to merge first, what to leave alone for a quarter, and how you tell when a change has actually stuck. Your listeners run exactly these teams, so it should be practical rather than theory.",
      "I lead campaigns across three regions and I’m leading our planning workstream this year. Happy to work to your format and length.",
      "Best,\nMaya",
    ]),
    piece("short", "Short version, for a guest form", [
      "Senior Director of Campaigns. I brought three regions onto one marketing calendar and grew qualified pipeline 40% in a year. I’d talk about how to do it, and what nobody warns you about.",
    ]),
    piece("follow-up", "Follow-up, if you hear nothing in a week", [
      "Hi, following up on my note about an episode on turning regional campaigns into one plan. Happy to fit your schedule, or to send a short outline first if that helps.",
    ]),
  ],
};

export const LIBRARY_PANE_COPY = {
  heading: "Content Library",
  lead: (n: number) => `${n} ${n === 1 ? "thing" : "things"} you’ve made, saved or added, newest first.`,
  make: "Make something new",
  search: "Search your library",
  show: "Show",
  saved: "Saved",
  listLabel: "Your library",
  noMatch: (q: string) => `Nothing matches “${q}”.`,
  matches: (n: number) => `${n} ${n === 1 ? "match" : "matches"}`,
  empty: "Nothing here yet. What you make in Growth Advisor, save in Insights or add yourself lands here.",
  meta: { changed: "Last changed", savedOn: "Saved", went: "Where it went", plan: "In your plan", from: "From", status: "Status", version: "Version" },
  savedStatus: "Saved from Insights",
  /** The next step on its own page, by where it stands. */
  next: {
    drafted: "Finish it",
    "in-progress": "Finish it",
    ready: "Use it",
    used: "Log what happened",
    waiting: "Log what happened",
    outcome: "Open it",
    closed: "Open it",
  } as Record<string, string>,
  copy: "Copy text",
  copied: "Copied to your clipboard",
  openInsights: "Open in Insights",
  /** Her own things: a file or a link, with tags and a note (Kate 3 Dec). */
  add: {
    button: "Add your own",
    heading: "Add to your library",
    lead: "Keep anything you want to come back to: a deck, a talk you gave, an article, a bio.",
    kind: "What are you adding?",
    file: "A file",
    link: "A link",
    choose: "Choose a file",
    chooseAgain: "Choose another file",
    noFile: "No file chosen",
    fileMissing: "Choose a file to add.",
    url: "Link",
    urlHint: "Paste the web address.",
    urlMissing: "Add the link.",
    urlInvalid: "Check the link: it should start with http:// or https://.",
    title: "Name",
    titleHint: "Optional. We’ll use the file’s name or the link if you leave it.",
    tags: "Tags",
    tagsHint: "Optional. Separate them with commas, e.g. talks, measurement.",
    note: "Note",
    noteHint: "Optional. Why you’re keeping it, or what to do with it.",
    later: "Later, ExecEngine will read what you add, and suggest how to use it.",
    save: "Add to library",
    cancel: "Cancel",
    added: (title: string) => `Added “${title}” to your library.`,
    tab: "Added by you",
    pill: "Yours",
    fileKind: "File",
    linkKind: "Link",
    meta: { added: "Added", kind: "Kind", file: "File", link: "Link", tags: "Tags" },
    noNote: "No note.",
    copyLink: "Copy link",
    remove: "Remove",
    removeName: (title: string) => `Remove ${title} from your library`,
    removed: (title: string) => `Removed “${title}”.`,
  },
  onlyPreview: "The full draft opens in its builder.",
  /** A draft saved from the Growth Advisor. */
  writtenStatus: "Draft",
  writtenFor: "Pitching for",
  question: (q: string) => `[${q}]`,
};

/** The box at the top of Insights & Opportunities, on every visit. On her first, what ExecEngine
 *  is, in Eric's words (2 Dec), with one row of links, one per part, in the rail's order. */
export const WELCOME_COPY = {
  heading: "Navigate your career path with intention.",
  body: "ExecEngine helps you build personalized momentum toward your goals, whether that’s a broader role, fresh insight, or a new way to share your expertise and perspective. Here’s what each part does.",
  partsLabel: "The parts of ExecEngine",
  /** On her first visit, a card for each part: what it is, and the first thing she would do there
   *  (Kate 3 Dec). */
  parts: {
    insights: { text: "Reads, events, podcasts and posts picked for where you want to go, new each day.", go: "Read and find stages to pitch" },
    presence: { text: "Your north star, what you bring, and the numbers that show you’re being seen.", go: "See where you stand" },
    advisor: { text: "Turns an opportunity or an idea into a pitch or a post in your own words.", go: "Write your first pitch" },
    library: { text: "Everything you’ve made and saved, and anything of your own you add.", go: "Keep what you make" },
  } as Record<Exclude<EricTabId, "profile">, { text: string; go: string }>,
};

/**
 * After her first visit the box tells a short story, in the states the dock picks (option A, Kate
 * 3 Dec): it greets her by name with where she's heading, what has happened, then the one thing to
 * do today and what it gets her. Caught up is when she has done or
 * put off everything. Each ends with a way down to the feed.
 */
export const STORY_COPY = {
  heading: (name: string) => (name ? `Hi ${name}, here’s what to do today.` : "Here’s what to do today."),
  caughtUpHeading: (name: string) => (name ? `That’s everything for today, ${name}.` : "That’s everything for today."),
  /** The last thing she did, in the sample: the pitch the sample win says landed. Its opportunity
   *  isn't offered again. */
  last: "On Monday you pitched the Marketing Leaders podcast.",
  lastOpportunity: "marketing-leaders-podcast",
  /** What has happened leads each state's story, so no two open alike (Kate 3 Dec). Her aim comes
   *  in only where it says why the thing matters. */
  deadline: (name: string, day: string) => `Proposals for ${name} close ${day}.`,
  /** The pitch with its name already said: after the deadline's news. */
  pitchIt: {
    Stages: "pitch a talk",
    Shows: "pitch yourself as a guest",
    "LinkedIn post": "write your reply post",
    Press: "send your pitch",
  } as Record<PitchTarget, string>,
  toward: (why: string, aim: string) => `${why.replace(/\.$/, "")}, a step toward ${aim}.`,
  checkinDue: "It’s been a week since your last check-in.",
  today: "Today,",
  /** After good news that happened today, so "today" isn't said twice. */
  next: "Next,",
  caughtUp: "You’ve done everything ExecEngine had for you today. Come back tomorrow for more.",
  /** Each kind of next thing: what to do, in the sentence, and why. */
  pitch: {
    Stages: (name: string) => `pitch a talk to ${name}`,
    Shows: (name: string) => `pitch yourself as a guest on ${name}`,
    "LinkedIn post": (name: string) => `write a reply post to ${name}`,
    Press: (name: string) => `pitch ${name}`,
  } as Record<PitchTarget, (name: string) => string>,
  win: {
    landed: (name: string, when: string) => `Good news: ${name} landed ${when}.`,
    published: (when: string) => `Good news: you published a post ${when}.`,
    what: (name: string, signal: string) => `add ${name.replace(/^your pitch to /, "")} to your ${signal}`,
    why: "That way your signals show it.",
    action: "Add it",
  },
  checkin: { what: "do your weekly check-in", why: "A few minutes keeps everything ExecEngine picks matched to where you’re heading." },
};

/* --- The alert the box leads with, one a visit --- */

export type EricAlertKind = "deadline" | "win" | "checkin" | "news";

/** Most urgent first: the box leads with the first of these open on a visit (Kate 3 Dec). */
export const ALERT_ORDER: readonly EricAlertKind[] = ["deadline", "win", "checkin", "news"];

/**
 * Which alerts are open on each sample visit after her first, playing in turn and then again, so a
 * reviewer sees each kind lead by reloading. A win shows only when she has one her signals don't
 * show yet; otherwise the next one leads.
 */
export const VISIT_ALERTS: readonly (readonly EricAlertKind[])[] = [
  ["deadline", "news"],
  ["win", "checkin", "news"],
  ["checkin", "news"],
  ["news"],
];

export const ALERT_COPY = {
  icon: { deadline: "clock", win: "trend-up", checkin: "check", news: "bell" } as Record<EricAlertKind, IconName>,
  label: {
    deadline: "Deadline coming up",
    win: "To add to your signals",
    checkin: "Your weekly check-in",
    news: "New in ExecEngine",
  } as Record<EricAlertKind, string>,
  /** The opportunity on her deadlines that is due soonest, in the sample. */
  deadline: {
    opportunity: "adtech-measurement-forum",
    text: (name: string, deadline: string) => `${name}: ${deadline.charAt(0).toLowerCase()}${deadline.slice(1)}.`,
  },
  checkin: {
    text: "A few minutes on your north star, and how your week went.",
    action: "Start your check-in",
  },
  news: {
    text: "You can now add your own work to the Content Library: a talk you gave, a podcast you were on, or something you wrote elsewhere.",
    action: "Open the Content Library",
  },
};

/** A win for the prototype, so a reviewer sees Presence and the box ask about one: used when she
 *  has no win of her own waiting. Dated the dock's today; the dock's reset brings it back. */
export const SAMPLE_WIN = {
  id: "sample-win-podcast",
  signal: "podcast" as SignalSourceId,
  name: "your pitch to the Marketing Leaders podcast",
  kind: "pitch" as const,
};

/** The weekly check-in: a modal over whatever page she is on. Its questions are still to come. */
export const CHECK_IN_COPY = {
  label: "Weekly check-in",
  kicker: "Weekly check-in",
  title: "How did your week go?",
  soon: "Coming soon. Each week ExecEngine will go back over your north star with you, your goals, strengths, impact and obstacles, and ask how your week went.",
  close: "Close the check-in",
};
