import type { DictationSample } from "@/flows/execengine-mvp/onboarding/shared/useDictation";

/**
 * What the mic "hears" in each place it is offered. The prototype talks to nothing, so
 * speaking types a sample answer in, word by word, that fits the question being asked.
 */
export const VOICE = {
  checkIn: {
    full: "It went well. I ran the planning review and two of the regional leads asked for the template.",
  },
  log: {
    full: "I spoke for about twenty minutes, and three people asked me for the slides afterwards.",
  },
  say: {
    full: "Most dashboards count activity, not results. I'd measure what changed for the business, and say so plainly.",
    addition: "and say so plainly.",
  },
  note: {
    full: "Make it shorter, and open with the number.",
    addition: "and open with the number.",
  },
  northStar: {
    full: "Lead marketing for a region within two years, and be known for planning that sales trusts.",
    addition: "and be known for planning that sales trusts.",
  },
} satisfies Record<string, DictationSample>;
