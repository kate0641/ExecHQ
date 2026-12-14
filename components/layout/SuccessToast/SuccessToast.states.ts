import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { SUCCESS_TOAST_COPY } from "@/mock/desktop";
import { SuccessToast } from "./SuccessToast";

const noop = () => {};
const library = {
  message: SUCCESS_TOAST_COPY.library.message,
  action: { label: SUCCESS_TOAST_COPY.library.link, href: "#" },
  dismissLabel: SUCCESS_TOAST_COPY.dismiss,
  onDismiss: noop,
  inPlace: true,
};

export const successToastStates = defineComponentStates({
  name: "SuccessToast",
  group: "feedback",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A green bar that drops in at the top of the screen she is looking at when something she did has been kept: added to her library, added to Upcoming, saved to her drafts. A white check, one line, a link to where it went and an X. It goes on its own after about five seconds, waiting while the pointer or focus is on it, never takes focus, and is announced politely. A win to add is PageNote's, at the top of Home. Drawn in place here.",
  component: SuccessToast,
  notApplicable: {
    disabled: "Its link and X always work.",
    loading: "It says something that has already happened.",
    error: "It only says something was kept; nothing on it can fail.",
    empty: "It only shows when something was kept.",
    active: "Its link and X have no pressed look of their own.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — added to your library", props: library },
    {
      label: "Added to Upcoming",
      props: { ...library, message: SUCCESS_TOAST_COPY.upcoming.message, action: { label: SUCCESS_TOAST_COPY.upcoming.link, href: "#" } },
    },
    {
      label: "Saved to your drafts",
      props: { ...library, message: SUCCESS_TOAST_COPY.drafts.message, action: { label: SUCCESS_TOAST_COPY.drafts.link, href: "#" } },
    },
    { label: "No link", props: { ...library, action: undefined } },
    {
      label: "Long text",
      props: { ...library, message: "Your pitch for The Retail Media and Commerce Marketing Leadership Summit has been added to Upcoming" },
    },
    { label: "Link — hover", props: { ...library, demo: "hover" as const } },
    { label: "Link — focus", props: { ...library, demo: "focus" as const } },
  ],
});
