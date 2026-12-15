import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT, NOT_INTERACTIVE } from "@/components/not-applicable";
import { Panel } from "./Panel";

export const panelStates = defineComponentStates({
  name: "Panel",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A titled surface. The generic container everything else composes with. `headingLevel` is explicit so heading order stays correct on whatever page the panel lands on.",
  component: Panel,
  notApplicable: {
    ...NOT_INTERACTIVE,
    loading: "A container: what it holds shows its own loading state.",
    error: "A container: what it holds shows its own errors.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    {
      label: "Default",
      props: {
        title: "Action steps",
        headingLevel: 3,
        children: "Panel body content sits here.",
      },
    },
    {
      label: "Inverse",
      props: {
        tone: "inverse",
        title: "Privacy promise",
        headingLevel: 3,
        children: "Your employer, your network and your colleagues never see this.",
      },
    },
    {
      label: "Band, a note from ExecEngine",
      description: "The navy strip exactly, in light blue with the title in ink: a note from ExecEngine. Week in review's Your progress and One idea for the week ahead.",
      props: {
        tone: "band",
        title: "Your progress",
        headingLevel: 3,
        children: "A quieter week out loud, and a useful one underneath.",
      },
    },
    {
      label: "Band, with an icon",
      description: "The band with an icon before its title, to tell apart notes that sit together: Week in review's Your progress (trend up) and One idea (lightbulb).",
      props: {
        tone: "band",
        title: "One idea for the week ahead",
        icon: "lightbulb",
        headingLevel: 3,
        children: "Write up one thing you heard at the Planning Leaders meetup while it's fresh.",
      },
    },
    {
      label: "Strip, with an icon",
      description: "The navy strip with an icon before its title; optional, as on the band.",
      props: {
        tone: "strip",
        title: "Core Strengths",
        icon: "star",
        headingLevel: 3,
        children: "Setting strategy · Getting people aligned · Turning results around",
      },
    },
    {
      label: "Strip, with Edit",
      description: "The title in a slim navy strip, Edit at its right as a text link: Presence's Who you are cards.",
      props: {
        tone: "strip",
        title: "Core Strengths",
        headingLevel: 3,
        headingId: "panel-strip-demo",
        children: "Setting strategy · Getting people aligned · Turning results around",
      },
    },
    {
      label: "No header",
      props: { children: "A bare surface, used when the heading lives elsewhere." },
    },
    {
      label: "Empty",
      props: { title: "Artifacts", headingLevel: 3 },
    },
  ],
});
