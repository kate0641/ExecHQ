import { createElement, type ComponentProps } from "react";
import { Button } from "@/components/primitives/Button";
import { defineComponentStates } from "@/components/types";
import { CONTENT_INSIDE } from "@/components/not-applicable";
import { GUIDE_C3 } from "@/mock/onboarding";
import { GuidePage } from "./GuidePage";

const noop = () => {};
const secondaryButton = { variant: "secondary", fullWidth: true } as ComponentProps<typeof Button>;

export const guidePageStates = defineComponentStates({
  name: "GuidePage",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "One page of the guided onboarding: the page and its main action at the foot. OnboardingSteps sits just before it. With an answer drawer, the question stays on the page and the drawer holds only the answer.",
  component: GuidePage,
  notApplicable: {
    ...CONTENT_INSIDE,
    empty: "Always has a title and its content.",
  },
  variants: [
    {
      label: "Cover",
      props: { cover: true, wordmark: true, title: GUIDE_C3.welcome.title, lede: GUIDE_C3.welcome.lede, primaryLabel: GUIDE_C3.welcome.cta, onPrimary: noop },
    },
    {
      label: "A page",
      props: {
        kicker: GUIDE_C3.direction.kicker,
        title: GUIDE_C3.direction.title,
        lede: GUIDE_C3.direction.lede,
        primaryLabel: "Continue",
        onPrimary: noop,
      },
    },
    {
      label: "Wide (web)",
      description: "The dark header runs edge to edge on web, the words in a wide centred column. The Positioning Statement's intro.",
      props: { layout: "wide", kicker: GUIDE_C3.direction.kicker, title: GUIDE_C3.direction.title, lede: GUIDE_C3.direction.lede, primaryLabel: "Continue", onPrimary: noop },
    },
    {
      label: "Split (web)",
      description: "Two halves on web: the header down the left, the work and its action on the right. Where You Are, Where You Want to Go and the statement.",
      props: { layout: "split", kicker: GUIDE_C3.direction.kicker, title: GUIDE_C3.direction.title, lede: GUIDE_C3.direction.lede, primaryLabel: "Continue", onPrimary: noop },
    },
    {
      label: "One form (web)",
      description: "The page's work is one form, held to the short content measure on web with its action the same width. The account.",
      props: { layout: "wide", form: true, kicker: GUIDE_C3.direction.kicker, title: GUIDE_C3.direction.title, primaryLabel: "Continue", onPrimary: noop },
    },
    {
      label: "A foot of its own",
      description: "Something else at the foot in place of the main action, such as the Positioning Statement's Back and Next.",
      props: {
        kicker: GUIDE_C3.signals.kicker,
        title: GUIDE_C3.signals.title,
        lede: GUIDE_C3.signals.lede,
        foot: createElement(Button, secondaryButton, GUIDE_C3.signals.skip),
      },
    },
  ],
});
