import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { GAMEPLAN_WELCOME } from "@/mock/desktop";
import { GameplanWelcome } from "./GameplanWelcome";

const base = { headingId: "demo-gameplan-welcome", copy: GAMEPLAN_WELCOME, onStart: () => {} };

export const gameplanWelcomeStates = defineComponentStates({
  name: "GameplanWelcome",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "What ExecEngine is, in the product's own words: the headline, what it helps with, the four parts of her gameplan one line each, the closing line in the serif, and one button to begin. On the MVP's Home it opens in a modal on Day 1, the first time she arrives, and closing it keeps it closed.",
  component: GameplanWelcome,
  notApplicable: {
    disabled: "Getting started is always open to her.",
    loading: "Its words are fixed; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    empty: "It always says the same thing.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default", props: base },
    { label: "Wide (desktop)", props: { ...base, layout: "wide" } },
    {
      label: "Long text",
      props: {
        ...base,
        copy: {
          ...GAMEPLAN_WELCOME,
          heading: "Navigate your career path with intention, one deliberate, well-chosen step at a time.",
          parts: [
            ...GAMEPLAN_WELCOME.parts.slice(0, 3),
            { ...GAMEPLAN_WELCOME.parts[3], rest: " keep your perspective sharp, with ideas, events, podcasts, articles and new opportunities to expand your presence inside and outside your company." },
          ],
        },
      },
    },
    { label: "Get started — hover", props: { ...base, demo: "hover" as const } },
    { label: "Get started — focus", props: { ...base, demo: "focus" as const } },
    { label: "Get started — pressed", props: { ...base, demo: "active" as const } },
  ],
});
