import { DIRECTION_MORE_C3, DIRECTION_PROMPTS_C1 } from "@/mock/onboarding";

/**
 * Erik Lite (Erik, 3 Dec): the first five places she can go, where every one is a career
 * direction and none is as granular as one presentation. The prep one is now the next big
 * role; its need, and so its plan, stay the same. Shared by the page and the advisor.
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

/** Behind Show more. Not sure is left to go deeper. Lead a bigger organization is now Become
 *  a thought leader (Erik, 3 Dec), which works on how widely she is seen. */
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
