import { pitchDraft, type PitchInputs } from "@/mock/eric";
import type { Day } from "@/flows/execengine-mvp/phone/home/home-days";
import type { SavedDraft } from "@/flows/execengine-mvp/store";

/**
 * What Erik Lite's Library already holds on each day, before anything she does
 * today: drafts she wrote in the Workshop and kept, and what she saved from the feed. Nothing on
 * Day 1, her first. What she sends, posts or goes to comes from Awaiting Feedback.
 */

const draft = (id: string, on: number, i: PitchInputs): SavedDraft & { on: number } => ({ id, on, target: i.target, ...pitchDraft(i) });

// Written for the AdTech Measurement Forum's call for talks: marked submitted, it goes with it.
const TALK = {
  ...draft("seed-talk-measurement", 6, {
    target: "Stages",
    format: "Talk abstract",
    theme: "Measuring what campaigns really do",
    tone: "Confident",
    audience: "AdTech peers",
    perspective: "We cut three dashboards and our campaigns got better",
  }),
  opp: "adtech-measurement-forum",
};
// The guest pitch she sent The Marketing Leaders podcast on Day 5, waiting in Awaiting Feedback.
const PODCAST = draft("seed-guest-podcast", 4, {
  target: "Shows",
  format: "Guest pitch",
  theme: "Measuring what campaigns really do",
  tone: "Warm",
  audience: "Marketing leaders",
  perspective: "We stopped counting clicks and started counting what changed",
});
const GUEST = draft("seed-guest-team", 16, {
  target: "Shows",
  format: "Guest pitch",
  theme: "Building a team from within",
  tone: "Warm",
  audience: "Marketing leaders",
  perspective: "The best leaders on my team were grown, not hired",
});
const OPED = draft("seed-oped-regions", 19, {
  target: "Press",
  format: "Op-ed pitch",
  theme: "Leading through change",
  tone: "Plain",
  audience: "Senior executives",
  perspective: "Running one calendar across three regions changed how we plan",
});

/** Her kept drafts, newest first, with the day she kept each. */
export const SEED_DRAFTS: Record<Day, (SavedDraft & { on: number })[]> = {
  1: [],
  3: [],
  7: [TALK, PODCAST],
  20: [OPED, GUEST, TALK, PODCAST],
};

/** What she had saved from the feed, newest first: reads, pitches, posts and events by id. */
export const SEED_SAVED: Record<Day, string[]> = {
  1: [],
  3: ["planning-season"],
  7: ["attend-measurement-breakfast", "widen-a-remit", "planning-season"],
  20: ["post-incrementality", "passed-over", "signal-and-noise", "attend-measurement-breakfast", "widen-a-remit", "planning-season"],
};
