import { PITCH_BUILDER as B, type PitchTarget } from "@/mock/desktop";

/** What the MVP's Workshop makes: a post, a pitch (to a stage or a show) or press. */
export type Kind = "Post" | "Pitch" | "Press";
export const KINDS: readonly Kind[] = ["Post", "Pitch", "Press"];
export const KIND_DETAILS: Record<Kind, string> = {
  Post: "A LinkedIn post to your network",
  Pitch: "A talk, a panel or a podcast",
  Press: "A journalist or outlet",
};
export const FORMATS: Record<Kind, readonly string[]> = {
  Post: B.format.options["LinkedIn post"],
  Pitch: ["Talk abstract", "Panel pitch", "Guest pitch", "Episode idea"],
  Press: B.format.options.Press,
};
/** The three, from the four the drafts are written for, and back: a pitch's kind says stage or show. */
export const kindOf = (t: PitchTarget | string): Kind => (t === "LinkedIn post" ? "Post" : t === "Press" ? "Press" : "Pitch");
export const targetOf = (k: Kind, format: string): PitchTarget =>
  k === "Post" ? "LinkedIn post" : k === "Press" ? "Press" : B.format.options.Shows.includes(format) ? "Shows" : "Stages";
