import { DIRECTION_MORE_C3, DIRECTION_PROMPTS_C1 } from "@/mock/onboarding";

/**
 * The first five places she can go. Every one is a career direction, none as granular as one
 * presentation. Shared by the page and the advisor.
 */
export const FIRST_DIRECTIONS = DIRECTION_PROMPTS_C1.map((prompt) =>
  prompt.id === "board"
    ? {
        ...prompt,
        label: "Get ready for my next big role",
        text: "Get ready for my next big role",
        blurb: "The role after this one, and being ready when it comes.",
      }
    : prompt,
);

/** Behind Show more. Not sure is left to go deeper. Become a thought leader works on how widely
 *  she is seen. */
export const MORE_DIRECTIONS = DIRECTION_MORE_C3.filter((prompt) => prompt.id !== "unsure").map((prompt) =>
  prompt.id === "bigger-org"
    ? {
        ...prompt,
        label: "Become a thought leader",
        text: "Become a thought leader",
        blurb: "Known for your point of view, inside your company and beyond it.",
        need: "visibility" as const,
      }
    : prompt,
);
