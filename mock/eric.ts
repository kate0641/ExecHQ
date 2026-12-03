import type { IconName } from "@/components/primitives/Icon";

/**
 * Eric's 12/2 direction for the desktop Playbook: the page becomes ExecEngine's home on web, with
 * five sections as tabs down the left. The words here are stand-ins written for Maya Chen (see
 * `mock/account.ts`) until Eric's own content arrives.
 */

export type EricTabId = "presence" | "advisor" | "insights" | "library" | "profile";

export const ERIC_TABS: readonly { id: EricTabId; label: string; icon: IconName; detail: string }[] = [
  { id: "presence", label: "Presence & Signal Data", icon: "trend-up", detail: "Where you stand" },
  { id: "advisor", label: "Growth Advisor", icon: "spark", detail: "Pitches and Sparks" },
  { id: "insights", label: "Insights & Opportunities", icon: "lightbulb", detail: "Matched to your goals" },
  { id: "library", label: "Content Library", icon: "folder", detail: "Everything you’ve made" },
  { id: "profile", label: "Profile", icon: "person", detail: "You and your settings" },
];

export const ERIC_COPY = {
  tabsLabel: "ExecEngine",
  closeRail: "Close the menu",
  openRail: "Open the menu",
  /** A tab whose content has not been given yet. */
  comingNext: (tab: string) => `${tab} comes next. Its content is on its way.`,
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

export type SignalSourceId = "linkedin" | "podcast" | "speaking" | "writing" | "events" | "press";

/**
 * The six signals the Signal Index adds up, in Eric's order, each with what her goal calls for.
 * Each counts as a percentage of its goal (never over 100), and the index is their average.
 * Where her Signal Picture already holds a number it is used; Events attended is new and lives here.
 */
export const SIGNAL_SOURCES: readonly {
  id: SignalSourceId;
  label: string;
  /** In a sentence: "post on LinkedIn". */
  doMore: string;
  goal: number;
  unit: string;
  /** Used when her Signal Picture has no number for it. */
  fallback: number;
  /** The button under ExecEngine's read when this is one of her two weakest, and where it goes. */
  action: string;
  goTo: { tab: "advisor"; target?: PitchTarget } | { tab: "insights"; kind?: OpportunityKind };
}[] = [
  { id: "linkedin", label: "LinkedIn followers", doMore: "post more on LinkedIn", goal: 2500, unit: "followers", fallback: 1240, action: "Write a LinkedIn post", goTo: { tab: "advisor", target: "LinkedIn post" } },
  { id: "podcast", label: "Podcast interviews", doMore: "get onto a podcast or two", goal: 4, unit: "interviews", fallback: 1, action: "Pitch a podcast", goTo: { tab: "advisor", target: "Shows" } },
  { id: "speaking", label: "Speaking opportunities", doMore: "take more speaking slots", goal: 4, unit: "talks", fallback: 1, action: "Pitch a talk", goTo: { tab: "advisor", target: "Stages" } },
  { id: "writing", label: "Blogs", doMore: "publish more of your own writing", goal: 12, unit: "posts", fallback: 4, action: "Write a post", goTo: { tab: "advisor", target: "LinkedIn post" } },
  { id: "events", label: "Events attended", doMore: "attend more events focused on AdTech", goal: 8, unit: "events", fallback: 2, action: "Find an AdTech event", goTo: { tab: "insights", kind: "event" } },
  { id: "press", label: "Press", doMore: "get quoted in the trade press", goal: 6, unit: "mentions", fallback: 2, action: "Pitch the trade press", goTo: { tab: "advisor", target: "Press" } },
];

export const SIGNAL_DATA_COPY = {
  heading: "Signal Data",
  indexLabel: "Signal Index",
  outOf: "out of 100",
  equationLabel: "How it’s worked out",
  equation: "LinkedIn + Podcast interviews + Speaking opportunities + Blogs + Events attended + Press",
  equationNote: "Each counts as a percentage of what your goals call for, up to 100, and the index is their average.",
  ofGoal: (now: string, goal: string, unit: string) => `${now} of ${goal} ${unit}`,
  assessmentLabel: "ExecEngine’s read",
  /** The goal the read ties itself to. */
  goal: "to be known outside the company for how AdTech campaigns are measured",
  assessment: (goal: string, first: string, second: string) =>
    `Your goal ${goal} will be greatly improved if you ${first} and ${second}. Those are where you are furthest from what the goal needs.`,
};

/**
 * Presence & Signal Data, laid out side by side (option B, Kate 2 Dec): Who you are at the left, a box
 * each, every one with Edit and Go deeper; Where you stand at the right.
 */
export const PRESENCE_LAYOUT_COPY = {
  who: "Who you are",
  where: "Where you stand",
  since: (date: string) => `Since ${date}`,
  direction: "Your direction",
  aspiredRole: "Aspired role",
  edit: "Edit",
  editName: (box: string) => `Edit ${box}`,
  save: "Save",
  cancel: "Cancel",
  perLine: "One per line",
  roleDetail: "What the role means to you",
  deeper: "Go deeper",
  deeperName: (box: string) => `Go deeper on ${box}`,
  signals: "Your signals",
  view: "Show your signals",
  towardGoal: "Toward goal",
  sinceStart: "Since start",
  newSignal: "New",
  indexAbout: "Six signals, each as a share of what your goals call for, averaged.",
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
    label: "ExecEngine: your direction",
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
  lead: "Tell ExecEngine where it’s going and what you think. You choose the rest, and it writes the draft.",
  target: { label: "Where is it going?", details: { "LinkedIn post": "A post to your network", Stages: "A talk or panel", Shows: "A podcast or show", Press: "A journalist or outlet" } as Record<PitchTarget, string> },
  perspective: {
    label: "Your perspective",
    hint: "What do you believe about this that others might not? A sentence or two in your own words.",
    placeholder: "e.g. Most AdTech dashboards measure what’s easy to count, not what moves the business.",
    missing: "Add your perspective, so the draft sounds like you.",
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
  /** The draft's side before it is written: a preview that takes shape as she chooses. */
  preview: {
    label: "Preview",
    live: "Updates as you choose",
    empty: "Choose where it’s going, and your draft starts to take shape here.",
    theme: "Your theme",
    format: "Draft",
    audience: "your audience",
  },
  missingChoices: "Choose where it’s going, a theme, a tone, a format and an audience.",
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

const openers: Record<string, string> = {
  Plain: "",
  Confident: "Here’s what I’ve learned. ",
  Bold: "Most people get this wrong. ",
  Warm: "Something I keep coming back to: ",
  Personal: "This one is personal. ",
};

export interface PitchInputs {
  target: PitchTarget;
  theme: string;
  tone: string;
  format: string;
  audience: string;
  perspective: string;
}

/** Lower-cases the first letter, but leaves a name such as "AdTech" alone. */
const lc = (s: string) => (/^[A-Z][a-z]*[A-Z]/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

/** A stand-in draft built from her choices; the product writes it with the advisor. */
export function pitchDraft(i: PitchInputs): { title: string; paragraphs: string[] } {
  const view = `${openers[i.tone] ?? ""}${i.perspective.trim().replace(/\.?$/, ".")}`;
  const t = lc(i.theme);
  switch (i.target) {
    case "LinkedIn post":
      return {
        title: `${i.format}: ${i.theme}`,
        paragraphs: [
          view,
          `I run campaigns for a living, and ${t} is where our work gets judged. For ${lc(i.audience)}, that should change what we measure first and what we stop reporting.`,
          i.format === "Question to my network" ? "Where do you see it differently?" : "What would you add?",
        ],
      };
    case "Stages":
      return {
        title: `${i.format}: ${i.theme}`,
        paragraphs: [
          `Hi [organiser], I’d like to propose a ${{ "Talk abstract": "talk", "Panel pitch": "panel" }[i.format] ?? lc(i.format)} on ${t} for ${lc(i.audience)}.`,
          `My angle: ${view}`,
          "I lead campaigns across three regions, so the session draws on what has worked in practice and what hasn’t. Happy to share an outline.",
        ],
      };
    case "Shows":
      return {
        title: `${i.format}: ${i.theme}`,
        paragraphs: [
          `Hi [host], I’d love to come on the show to talk about ${t}. Your listeners include ${lc(i.audience)}, and this is a conversation they are already having.`,
          `What I’d bring: ${view}`,
          "I can share three questions to start from if that helps.",
        ],
      };
    case "Press":
      return {
        title: `${i.format}: ${i.theme}`,
        paragraphs: [
          `Hi [journalist], if you’re covering ${t}, I can offer ${i.format === "Expert comment" ? "a comment" : `an ${lc(i.format)}`} from the campaign side.`,
          `My view: ${view}`,
          "I’m available this week and can turn a quote around the same day.",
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
      return [paragraphs[0], "When we made this shift, qualified pipeline grew 40% in a year.", ...paragraphs.slice(1)];
    case "Stronger close":
      return [...paragraphs.slice(0, -1), "If this is on your agenda, let’s talk."];
    default:
      return paragraphs;
  }
}

/** Sparks: ideas for growing her presence. Build this fills in the Pitch Builder. */
export const SPARKS_COPY = {
  heading: "Sparks",
  lead: "Ideas for growing your presence, from your goals and your Signal Data.",
  studioLead: "Start from a Spark, or build your own.",
  build: "Build this",
  buildName: (title: string) => `Build this: ${title}`,
};

export const SPARK_IDEAS: readonly { id: string; target: PitchTarget; title: string; why: string; theme: string; format: string }[] = [
  {
    id: "dashboard-post",
    target: "LinkedIn post",
    title: "Post the dashboard you stopped using",
    why: "LinkedIn is half way to your goal. A story about what you stopped measuring is the kind of post that travels.",
    theme: "Measuring what campaigns really do",
    format: "Story",
  },
  {
    id: "summit-panel",
    target: "Stages",
    title: "Pitch a panel for an AdTech summit",
    why: "Speaking is one of your two lowest signals. Spring calls for speakers open in January.",
    theme: "Where AdTech is heading",
    format: "Panel pitch",
  },
  {
    id: "podcast-guest",
    target: "Shows",
    title: "Be a guest on a marketing podcast",
    why: "Two more interviews would complete your podcast goal, and hosts look for guests with a clear angle.",
    theme: "Lessons from a turnaround",
    format: "Guest pitch",
  },
  {
    id: "trade-comment",
    target: "Press",
    title: "Offer a comment on campaign measurement",
    why: "Trade press runs measurement stories most weeks. A ready comment is the quickest way in.",
    theme: "Measuring what campaigns really do",
    format: "Expert comment",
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
    kindShort: { event: "Event", podcast: "Podcast", article: "Article or post" } as Record<OpportunityKind, string>,
    relevance: "Relevance",
    match: (n: number) => `${n}% match`,
    value: "Value to you",
    why: "Why it fits",
    date: "When",
    where: "Where",
    deadline: "Deadline",
    contact: "Key contact",
    source: "Source",
    honest: "Picked by ExecEngine from your goals. Check the details before you reach out.",
  },
  /** The tab as a feed, like the Briefing (option A, Kate 2 Dec). */
  feed: {
    lead: (date: string, sources: number) => `${date} · from ${sources} sources`,
    show: "Show",
    sortLabel: "Sort by",
    sorts: { match: "Best match", deadline: "Deadline soonest" },
    feedLabel: "Today’s reads and opportunities",
    readKind: "Read",
    minutes: (n: number) => `${n} min`,
    readIt: "Read it",
    readItName: (title: string) => `Read it in the Briefing: ${title}`,
    save: "Save",
    saved: "Saved",
    saveName: (title: string) => `Save ${title}`,
    details: "Contact and details",
    fewer: "Fewer details",
    detailsName: (title: string) => `Contact and details for ${title}`,
    pitch: { Stages: "Pitch a talk", Shows: "Pitch yourself as a guest", "LinkedIn post": "Write a reply post", Press: "Pitch this" } as Record<PitchTarget, string>,
    pitchName: (action: string, title: string) => `${action}: ${title}`,
    due: (date: string) => `Due ${date}`,
    deadlines: "Deadlines coming up",
    sources: "Your sources",
    savedHeading: "Saved",
    savedEmpty: "Nothing saved yet. Save a read or an opportunity to come back to it.",
  },
};

export type OpportunityKind = "event" | "podcast" | "article";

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
  date?: string;
  where?: string;
  deadline?: string;
  source?: string;
  contact: { person?: string; route: string };
  /** The deadline as a date, for sorting and the Deadlines coming up list. */
  dueOn?: string;
  /** Where Pitch this takes her in the Pitch Builder. */
  pitch: PitchTarget;
}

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
    date: "Thu 18 March 2027",
    where: "New York",
    deadline: "Talk proposals due Fri 15 January 2027",
    contact: { person: "Lena Ortiz, programme lead", route: "speakers@adtechforum.example" },
    dueOn: "2027-01-15",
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
    date: "Tue 27 – Wed 28 April 2027",
    where: "Chicago",
    deadline: "Call for proposals closes Mon 1 February 2027",
    contact: { route: "Call for proposals form, commercialstrategysummit.example/speak" },
    dueOn: "2027-02-01",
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
    date: "Wed 9 June 2027",
    where: "Online",
    deadline: "Proposals reviewed each quarter; next review Wed 31 March 2027",
    contact: { route: "speakers@planningleaders.example" },
    dueOn: "2027-03-31",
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
    contact: { person: "Priya Shah, guest producer", route: "Guest form, marketingleaders.example/guests" },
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
    contact: { person: "Marcus Bell, host", route: "guests@signalandnoise.example" },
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
    contact: { route: "bookings@scopeandscale.example" },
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
    source: "Fieldwork Marketing Weekly",
    contact: { person: "Author: Sam Ruiz, Head of Growth", route: "On LinkedIn" },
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
    source: "Commercial Leader Quarterly",
    contact: { person: "Dana Okafor, opinion editor", route: "opinion@commercialleader.example" },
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
    source: "The Oakmont CMO Letter",
    deadline: "Answers in by Fri 29 January 2027",
    contact: { route: "letters@oakmontcmo.example" },
    dueOn: "2027-01-29",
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
    body: "Your direction, goals, strengths, impact and obstacles, with Edit and Go deeper on each.",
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
export const LIBRARY_PANE_COPY = {
  heading: "Content Library",
  lead: (n: number) => `${n} ${n === 1 ? "thing" : "things"} you’ve made or saved, newest first.`,
  make: "Make something new",
  search: "Search your library",
  show: "Show",
  saved: "Saved",
  listLabel: "Your library",
  noMatch: (q: string) => `Nothing matches “${q}”.`,
  matches: (n: number) => `${n} ${n === 1 ? "match" : "matches"}`,
  empty: "Nothing here yet. What you make in Growth Advisor and save in Insights lands here.",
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
  onlyPreview: "The full draft opens in its builder.",
  question: (q: string) => `[${q}]`,
};

/** What ExecEngine is, in Eric's words (2 Dec), as a welcome panel at the top of Presence. Each line
 *  of the list opens the part of ExecEngine it describes. */
export const WELCOME_COPY = {
  heading: "Navigate your career path with intention.",
  body: "ExecEngine helps you build personalized momentum toward your goals, whether that’s a broader role, fresh insight, or a new way to share your expertise and perspective.",
  lead: "Everything comes together in one gameplan that evolves as you grow:",
  parts: [
    { id: "signals", before: "Presence and signals", after: " show where you stand today.", icon: "trend-up" },
    { id: "goals", before: "Growth goals", after: " define where you’re headed.", icon: "target" },
    { id: "positioning", before: "Your positioning statement", after: " shapes what you want to be known for.", icon: "person" },
    { id: "insights", before: "Insights", after: " keep your perspective sharp, with ideas and new opportunities to expand your presence.", icon: "lightbulb" },
  ] as const satisfies readonly { id: string; before: string; after: string; icon: IconName }[],
  close: "Close the welcome",
  closing: "Every step you take feeds back into your gameplan, so it gets sharper as you do.",
  /** At the foot of the rail, to bring it back. */
  reopen: "How ExecEngine works",
};

export type WelcomePart = (typeof WELCOME_COPY.parts)[number]["id"];
