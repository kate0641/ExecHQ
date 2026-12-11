import { createElement, Fragment } from "react";
import { defineComponentStates } from "@/components/types";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { NumberField } from "@/components/form/NumberField";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { PRESENCE_LAYOUT_COPY as L, SIGNAL_DATA_COPY as SD, SIGNAL_SOURCES, type SignalSourceId } from "@/mock/eric";
import { SignalPicture } from "./SignalPicture";

const noop = () => {};
const h = createElement;

/** As on Presence & Signal Data: a small icon before each signal's name. */
const ICONS: Record<SignalSourceId, IconName> = {
  linkedin: "linkedin",
  podcast: "mic",
  speaking: "people",
  writing: "pencil",
  events: "calendar",
  press: "document",
};
const START: Record<SignalSourceId, number> = { linkedin: 1240, podcast: 1, speaking: 1, writing: 3, events: 2, press: 2 };
const NOW: Record<SignalSourceId, number> = { linkedin: 1240, podcast: 2, speaking: 1, writing: 4, events: 4, press: 3 };
const fmt = (n: number) => n.toLocaleString("en-US");
const row = (s: (typeof SIGNAL_SOURCES)[number], then: string, now: string) => ({ id: s.id, icon: ICONS[s.id], label: s.label, then, now });
const filled = SIGNAL_SOURCES.map((s) => row(s, fmt(START[s.id]), fmt(NOW[s.id])));
const zero = SIGNAL_SOURCES.map((s) => row(s, "0", "0"));
const partly = SIGNAL_SOURCES.map((s) => (s.id === "events" || s.id === "press" ? row(s, "–", SD.noNumber) : row(s, fmt(START[s.id]), fmt(NOW[s.id]))));

const linkedin = SIGNAL_SOURCES[0];
const goal = "Lead a team of my own within the next year";
const next = {
  label: SD.nextLabel,
  title: "Post more on LinkedIn",
  why: SD.nextWhy("goal", goal, linkedin.label),
  onClick: noop,
  actionLabel: linkedin.action,
};

/** Under the rows once she has numbers: the way to change them. */
const updateFoot = (lead?: string) =>
  h(
    "div",
    { className: "presence-signals__foot" },
    lead ? h("p", { className: "eric-section__text" }, lead) : null,
    h(Button, { variant: "secondary", size: "sm", onClick: noop, children: h(Fragment, null, h(Icon, { name: "pencil", size: 16 }), L.update) }),
  );

/** Nothing added yet: what adding her numbers does for her, and two ways in of one size. */
const zeroFoot = h(
  "div",
  { className: "presence-signals__foot" },
  h("p", { className: "eric-section__text" }, SD.pictureEmpty),
  h(
    "div",
    { className: "who-box__actions" },
    h(Button, { variant: "secondary", onClick: noop, children: "Start me at zero" }),
    h(Button, { variant: "secondary", onClick: noop, children: h(Fragment, null, h(Icon, { name: "plus", size: 16 }), SD.addMissing) }),
  ),
);

/** Add your numbers: the rows become six number fields. */
const form = h(
  "form",
  { className: "presence-signals__form", onSubmit: (e: { preventDefault: () => void }) => e.preventDefault() },
  h("p", { className: "eric-section__text" }, L.updateLead),
  ...SIGNAL_SOURCES.map((s) =>
    h(NumberField, { key: s.id, label: s.label, value: "", onChange: noop, size: s.id === "linkedin" ? "wide" : "compact", placeholder: "" }),
  ),
  h(
    "div",
    { className: "who-box__actions" },
    h(Button, { type: "submit", variant: "primary", size: "sm", children: L.save }),
    h(Button, { type: "button", variant: "secondary", size: "sm", onClick: noop, children: L.cancel }),
  ),
);

const base = {
  name: SD.picture,
  asOf: L.since("Thu, Dec 3, 2026"),
  thenLabel: SD.start,
  nowLabel: SD.now,
  rows: filled,
  footer: updateFoot(),
  next,
  headingId: "signal-picture-demo",
  className: "signal-picture--card signal-picture--two-tone",
};

const win = {
  items: [{ id: "win", source: "Podcast interviews", text: SD.winPitch("The Marketing Leaders", "last week", "Podcast interviews"), actionLabel: SD.addIt }],
  kicker: SD.winKicker,
  label: SD.winLabel,
  dismissLabel: SD.notNow,
  dismissName: () => SD.notNowName("Podcast interviews"),
  closeIcon: true,
  onAction: noop,
  onDismiss: noop,
};

const grew = {
  items: [{ id: "just-grew", source: SD.grewSource, text: SD.justGrew([{ label: "Events attended", by: "2", now: "4" }]) }],
  kicker: SD.goodKicker,
  label: SD.goodJob,
  dismissLabel: L.cancel,
  dismissName: SD.dismissGood,
  closeIcon: true,
  onDismiss: noop,
};

export const signalPictureStates = defineComponentStates({
  name: "SignalPicture",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "Where you stand, on Presence & Signal Data (phone and desktop alike): a two-tone card with its title in a navy head and the date over it, then her six signals with an icon each, where she started beside where she is now. A win to add, or what just went up, sits on a strip under the head. Under the rows, the way to change her numbers, then one next move tied to her goal. Every number is entered by hand; with none yet every signal shows at zero, with Start me at zero and Add your numbers. signal-picture--two-tone gives it this look on any page.",
  component: SignalPicture,
  notApplicable: {
    hover: "Its only controls are Buttons, which show their own states.",
    focus: "Its only controls are Buttons, which show their own states.",
    active: "Its only controls are Buttons, which show their own states.",
    disabled: "Everything on it can always be used.",
    loading: "Written from local data: there is nothing to wait for.",
    error: "Nothing can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — her numbers and a next move", props: base },
    { label: "A win to add — on the strip under the head", props: { ...base, spark: win } },
    { label: "Just grew — what went up when she saved", props: { ...base, spark: grew } },
    {
      label: "Empty — every signal at zero, two ways in",
      description: "Nothing added yet: every signal still shows, at zero, so she sees what ExecEngine tracks.",
      props: { ...base, rows: zero, footer: zeroFoot, next: undefined },
    },
    { label: "Adding her numbers — the rows become a form", props: { ...base, empty: form } },
    {
      label: "Some numbers missing — Not added, and a nudge",
      props: { ...base, rows: partly, footer: updateFoot(SD.missing(["Events attended", "Press mentions"])) },
    },
    {
      label: "Long text — a long next move wraps",
      props: {
        ...base,
        next: { ...next, title: "Post more on LinkedIn, the kind of post that reaches directors and above across marketing, product and communications" },
      },
    },
  ],
});
