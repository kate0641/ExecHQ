import { createElement } from "react";
import { defineComponentStates } from "@/components/types";
import { CONTROLS_INSIDE, NOT_AN_INPUT } from "@/components/not-applicable";
import { Button } from "@/components/primitives/Button";
import { FeedCard } from "./FeedCard";

const pitch = createElement(Button, null, "Pitch a talk");
const pick = {
  as: "article" as const,
  picture: { icon: "calendar" as const, tone: "event" },
  tag: { label: "Speak" },
  stamp: { icon: "arrow-up" as const, label: "Pitch", srLabel: "Came in as a pitch", time: "2:20 PM", dateTime: "2026-12-05" },
  name: "The Commercial Strategy Summit",
  headingLevel: 3 as const,
  link: { text: "See the event on commercialstrategysummit.example", href: "https://commercialstrategysummit.example", newTabLabel: "(opens in a new tab)" },
  why: { label: "Why it fits · Strong match", text: "Its planning track is the work you lead across three regions, and the room is leaders two levels above you." },
  facts: [
    { icon: "calendar" as const, label: "When", text: "Thu 21 January 2027" },
    { icon: "pin" as const, label: "Where", text: "London" },
    { icon: "clock" as const, label: "Deadline", text: "Talk proposals due Fri 15 January", more: "5 weeks left" },
  ],
  actions: pitch,
};

export const feedCardStates = defineComponentStates({
  name: "FeedCard",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "One pick, or one move, as a card: its picture with one tag (a Badge), its kind and time in a feed, its name (with its author and the LinkedIn icon, for a post), one link out, what it is or why it fits in the green box, its facts one line each, then its buttons. The Insights feed, Home's moves and the opportunities on Home use it. A close deadline turns its fact urgent.",
  component: FeedCard,
  notApplicable: {
    ...CONTROLS_INSIDE,
    loading: "Picks arrive whole each morning; there is nothing to wait for.",
    error: "Nothing on it can fail; its buttons go elsewhere.",
    empty: "A card is only made for a pick or a move; an empty feed says so instead.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — a pick in the feed", props: pick },
    {
      label: "Why it fits folded — the feed's cards, opened with a tap",
      props: { ...pick, why: { ...pick.why, fold: true } },
    },
    {
      label: "No picture — the feed's compact card, Save at its corner, the tag after the time",
      props: { ...pick, picture: undefined, why: { ...pick.why, fold: true } },
    },
    {
      label: "With a photo",
      description: "A real photo fills the picture in place of the icon, and goes grey with the rest when colour is off.",
      props: { ...pick, picture: { icon: "calendar" as const, tone: "event", photo: "mvp-strategy-summit" } },
    },
    {
      label: "Top Move",
      description: "The day's leading opportunity on Home: the star on its tag, and the large name.",
      props: {
        picture: { icon: "document" as const, tone: "article" },
        tag: { label: "Top Move", icon: "star" as const },
        name: "“Attribution is broken. Here’s what to measure instead.”",
        size: "large" as const,
        why: { label: "Why it fits", text: "It is your perspective, said by someone else. A reply post puts your name next to it." },
        actions: createElement(Button, null, "Draft my reply"),
      },
    },
    {
      label: "With a byline — a LinkedIn post",
      description: "A post someone else wrote: the LinkedIn icon and its author under the name, so the quotes read as their words.",
      props: {
        picture: { icon: "document" as const, tone: "article" },
        tag: { label: "Top Move", icon: "star" as const },
        name: "“Attribution is broken. Here’s what to measure instead.”",
        byline: { icon: "linkedin" as const, text: "Sam Ruiz, Head of Growth", srLabel: "LinkedIn post by" },
        size: "large" as const,
        why: { label: "Why it fits", text: "It is your perspective, said by someone else. A reply post puts your name next to it." },
        actions: createElement(Button, null, "Draft my reply"),
      },
    },
    {
      label: "With a byline and a deadline — an article's call for answers",
      description: "The date that matters sits under the byline, in the same group, before why it fits.",
      props: {
        picture: { icon: "document" as const, tone: "article" },
        tag: { label: "Good match" },
        name: "The Oakmont CMO Letter: reader roundup on measurement",
        byline: { icon: "document" as const, text: "The Oakmont CMO Letter", srLabel: "Published in" },
        underByline: createElement("p", { className: "ehome-move__date" }, "Answers in by Fri 29 January 2027"),
        size: "large" as const,
        why: { label: "Why it fits", text: "A two-line answer could be your first press mention this year." },
        actions: createElement(Button, null, "Draft my pitch"),
      },
    },
    {
      label: "With a logo — a site that gives only its logo",
      description: "A newsletter or article whose page gives no photo, only its logo: the logo whole in the middle of a navy band. Here the publication's name, set as a wordmark, stands in for the logo the real product loads.",
      props: {
        picture: { icon: "document" as const, tone: "article", logo: "The Oakmont CMO Letter" },
        tag: { label: "Good match" },
        name: "The Oakmont CMO Letter: reader roundup on measurement",
        byline: { icon: "document" as const, text: "The Oakmont CMO Letter", srLabel: "Published in" },
        size: "large" as const,
        why: { label: "Why it fits", text: "A two-line answer could be your first press mention this year." },
        actions: createElement(Button, null, "Draft my pitch"),
      },
    },
    {
      label: "With a square cover — a podcast",
      description: "A podcast's square show art, whole inside a navy band rather than filling it. This is a stand-in square carrying the show's name; the real product loads the show's own cover.",
      props: {
        picture: { icon: "mic" as const, tone: "podcast", cover: { name: "The Marketing Leaders podcast", tone: "article" } },
        tag: { label: "Strong match" },
        name: "The Marketing Leaders podcast",
        byline: { icon: "mic" as const, text: "Weekly, about 40 minutes", srLabel: "Podcast:" },
        size: "large" as const,
        why: { label: "Why it fits", text: "Two more interviews would complete your podcast goal, and it books guests with a clear angle." },
        actions: createElement(Button, null, "Draft my pitch"),
      },
    },
    {
      label: "A move on Home",
      description: "What she does next, with what it is in a sentence in place of why it fits.",
      props: {
        picture: { icon: "message" as const, tone: "read" },
        tag: { label: "Weekly check-in" },
        name: "How did your week go?",
        size: "large" as const,
        desc: "Four short questions, so your plan keeps up with you.",
        actions: createElement(Button, null, "Start check-in"),
      },
    },
    {
      label: "Urgent deadline",
      description: "Under a week left: the deadline fact turns urgent.",
      props: { ...pick, facts: [{ icon: "clock" as const, label: "Deadline", text: "Talk proposals due Fri 11 December", more: "2 days left", urgent: true }] },
    },
    {
      label: "Long text",
      props: {
        ...pick,
        name: "The Commercial Strategy Summit for Regional and Global Marketing Leaders in Retail Media",
        why: {
          label: "Why it fits · Good match",
          text: "Its planning track is the work you lead across three regions, the room is leaders two levels above you, and two of last year's speakers now run marketing at companies the size of yours.",
        },
      },
    },
  ],
});
