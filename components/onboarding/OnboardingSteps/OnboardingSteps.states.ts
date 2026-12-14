import { defineComponentStates } from "@/components/types";
import { FIXED_CONTENT, NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { OnboardingSteps } from "./OnboardingSteps";

export const onboardingStepsStates = defineComponentStates({
  name: "OnboardingSteps",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "Onboarding's three parts across the top of the dark header: Account, Positioning Statement, Your Future. Each name has a thick bar under it; done parts and the current one are filled, the current name bold, the ones to come muted. Placed just before GuidePage so it stays put while the page changes.",
  component: OnboardingSteps,
  notApplicable: {
    ...NOT_INTERACTIVE,
    ...FIXED_CONTENT,
    empty: "Always shows the three parts.",
    "long text": "The three part names are fixed.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Account", props: { at: 0 } },
    { label: "Positioning Statement", props: { at: 1 } },
    { label: "Your Future", props: { at: 2 } },
  ],
});
