import { createElement } from "react";
import { BaselineForm } from "@/components/homepage/BaselineForm";
import { defineComponentStates } from "@/components/types";
import { Icon } from "@/components/primitives/Icon";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { presenceCounts, withAdded } from "@/lib/presence";
import { SIGNAL_PICTURE_COPY as C } from "@/mock/homepage";
import { PRESENCE_KINDS, PRESENCE_STUB, SPARK_COPY } from "@/mock/accounts-stub";
import { SignalPicture } from "./SignalPicture";

const noop = () => {};
const rows = presenceCounts("2026-11-03", withAdded([])).map((p) => ({
  id: p.kind,
  label: PRESENCE_KINDS[p.kind].label,
  then: p.then,
  now: p.now,
}));
const base = {
  name: C.heading,
  asOf: C.asOf("Mon, Oct 5, 2026"),
  rows,
  thenLabel: "Start",
  nowLabel: "Now",
  next: { label: C.nextLabel, title: PRESENCE_STUB.tryThis.title, why: PRESENCE_STUB.tryThis.why, href: "/playbook-flow/concept-3", actionLabel: C.nextAction },
  detailHref: "/signals/concept-2",
  detailLabel: C.detailLabel,
  headingId: "signal-picture-demo",
};
const spark = {
  items: [{ id: "demo", source: SPARK_COPY.source.press, text: SPARK_COPY.press("Marketing Week", 3) }],
  label: SPARK_COPY.label,
  dismissLabel: SPARK_COPY.dismiss,
  dismissName: SPARK_COPY.dismissNote,
  onDismiss: noop,
};

export const signalPictureStates = defineComponentStates({
  name: "SignalPicture",
  group: "cards",
  status: "draft",
  flows: ["homepage"],
  description:
    "The foot of the homepage: where she started beside where she is now across what she has put out there, one note of what has moved, one thing to try next. All of it is entered by hand. With nothing entered it asks where she is starting from, in one short form.",
  component: SignalPicture,
  notApplicable: {
    hover: "Its only controls are a Button and a link, which show their own states.",
    focus: "Its only controls are a Button and a link, which show their own states.",
    active: "Its only controls are a Button and a link, which show their own states.",
    disabled: "Everything on it can always be used.",
    loading: "Written from local data: there is nothing to wait for.",
    error: "Nothing can fail.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — overview, a note and a next move", props: { ...base, spark } },
    { label: "No note — nothing has moved lately", props: base },
    { label: "Next move under the card — as on Home", description: "The next move sits on its own under the Signal Picture instead of inside it.", props: { ...base, spark, nextOutside: true } },
    { label: "Empty — asking where she is starting from", props: { ...base, rows: [], spark: undefined, next: undefined, empty: createElement(BaselineForm, { onSave: noop, onSkip: noop }) } },
    {
      label: "With a control beside the label — as in ExecEngine Lite",
      description: "A round button sits at the top right of the next move, beside its label.",
      props: {
        ...base,
        next: {
          ...base.next,
          aside: createElement("button", { type: "button", className: "lite-task__icon lite-task__deeper", "aria-label": "Dig deeper on your signals" }, createElement(Icon, { name: "spark", size: 20 })),
        },
      },
    },
    {
      label: "Long text — a long next move wraps",
      props: {
        ...base,
        spark,
        next: { ...base.next, title: "Pitch one show about planning as a leadership skill, the kind that reaches directors and above across marketing, product and communications", why: PRESENCE_STUB.tryThis.why },
      },
    },
  ],
});
