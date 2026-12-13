import { createElement, type ComponentProps } from "react";
import { MailNotification } from "@/components/login/MailNotification";
import { Button } from "@/components/primitives/Button";
import { defineComponentStates } from "@/components/types";
import { CONTENT_INSIDE } from "@/components/not-applicable";
import { LOGIN_COPY } from "@/mock/login";
import { GUIDE_C3 } from "@/mock/onboarding";
import { GuidePage } from "./GuidePage";

const noop = () => {};
const primaryButton = { variant: "primary" } as ComponentProps<typeof Button>;
const secondaryButton = { variant: "secondary", fullWidth: true } as ComponentProps<typeof Button>;

export const guidePageStates = defineComponentStates({
  name: "GuidePage",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "One page of Concept 3, the guided onboarding: a thin progress line with no words, what ExecEngine knows so far, the page, and a margin note saying why it is there. With an answer drawer, the question and its reason stay on the page and the drawer holds only the answer.",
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
      label: "A page with its note",
      props: {
        part: GUIDE_C3.parts[1],
        position: "1 of 4",
        partIndex: 1,
        partCount: GUIDE_C3.parts.length,
        kicker: GUIDE_C3.direction.kicker,
        title: GUIDE_C3.direction.title,
        lede: GUIDE_C3.direction.lede,
        why: GUIDE_C3.direction.why,
        primaryLabel: "Continue",
        onPrimary: noop,
      },
    },
    {
      label: "With the progress line",
      description:
        "A thin line at the top of every onboarding page after the Welcome, with no words: how far through she is, an estimate since paths differ (Kate, 2026-11-12). Here, about a third of the way.",
      props: {
        progress: 0.35,
        kicker: GUIDE_C3.direction.kicker,
        title: GUIDE_C3.direction.title,
        lede: GUIDE_C3.direction.lede,
        why: GUIDE_C3.direction.why,
        primaryLabel: "Continue",
        onPrimary: noop,
      },
    },
    {
      label: "On a navy page",
      description:
        "A step with no drawer, flooded navy: the headline and section labels in yellow, white cards on it, the progress line in the light colours. What ExecEngine is, the plans, the plan, Done. The words are the old onboarding Signals page, kept as an example.",
      props: {
        navy: true,
        progress: 0.24,
        kicker: GUIDE_C3.signals.kicker,
        title: GUIDE_C3.signals.title,
        lede: GUIDE_C3.signals.lede,
        why: GUIDE_C3.direction.why,
        primaryLabel: GUIDE_C3.signals.add,
        onPrimary: noop,
        secondaryLabel: GUIDE_C3.signals.skip,
        onSecondary: noop,
      },
    },
    {
      label: "Foot only offers a way past",
      props: {
        kicker: GUIDE_C3.signals.kicker,
        title: GUIDE_C3.signals.title,
        primaryLabel: GUIDE_C3.signals.skip,
        primaryVariant: "secondary" as const,
        onPrimary: noop,
      },
    },
    {
      label: "With a second action",
      props: {
        part: GUIDE_C3.parts[0],
        position: "4 of 4",
        partIndex: 0,
        partCount: GUIDE_C3.parts.length,
        kicker: GUIDE_C3.signals.kicker,
        title: GUIDE_C3.signals.title,
        lede: GUIDE_C3.signals.lede,
        primaryLabel: GUIDE_C3.signals.add,
        onPrimary: noop,
        secondaryLabel: GUIDE_C3.signals.skip,
        onSecondary: noop,
      },
    },
    {
      label: "Main action under the top card",
      description: "The stage check-in's read-back: its way on sits straight under the top card, at the right, and nothing is pinned to the foot.",
      props: {
        navy: true,
        kicker: GUIDE_C3.signals.kicker,
        title: GUIDE_C3.signals.title,
        lede: GUIDE_C3.signals.lede,
        headAction: createElement(Button, primaryButton, GUIDE_C3.signals.add),
        foot: createElement(Button, secondaryButton, GUIDE_C3.signals.skip),
      },
    },
    {
      label: "With a notification over it",
      description: "The code email arriving on the page that asks for it, drawn as the phone's own notification.",
      props: {
        kicker: GUIDE_C3.verify.kicker,
        title: GUIDE_C3.verify.title,
        lede: GUIDE_C3.verify.lede("maya.chen@example.com"),
        overlay: createElement(MailNotification, {
          from: LOGIN_COPY.email.from,
          subject: GUIDE_C3.verify.email.subject,
          preview: GUIDE_C3.verify.email.preview,
        }),
      },
    },
  ],
});
