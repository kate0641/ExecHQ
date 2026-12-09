import { defineComponentStates } from "@/components/types";
import { CONTENT_INSIDE, CONTROLS_INSIDE } from "@/components/not-applicable";
import { ConfirmDialog } from "./ConfirmDialog";

const noop = () => {};

export const confirmDialogStates = defineComponentStates({
  name: "ConfirmDialog",
  group: "layout",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "One short question before something that can't be taken back: signing out, removing a draft or a file. A modal Sheet with the action first and the way back under it. Cancel, Escape and a tap outside keep things as they are. Shown in place here.",
  component: ConfirmDialog,
  notApplicable: {
    ...CONTROLS_INSIDE,
    ...CONTENT_INSIDE,
    empty: "Always has a question and its two buttons.",
  },
  variants: [
    {
      label: "Default",
      description: "Sign out, for members and admins.",
      props: {
        open: true,
        inline: true,
        heading: "Sign out?",
        body: "Next time, we’ll email a login code to maya.chen@example.com.",
        confirm: "Sign out",
        cancel: "Stay signed in",
        onConfirm: noop,
        onCancel: noop,
      },
    },
    {
      label: "Danger",
      description: "When going ahead deletes something: removing a draft or a file from the Library.",
      props: {
        open: true,
        inline: true,
        tone: "danger",
        heading: "Remove this draft?",
        body: "“Dashboards that change decisions” will be gone from your Library. This can’t be undone.",
        confirm: "Remove",
        cancel: "Keep it",
        onConfirm: noop,
        onCancel: noop,
      },
    },
    {
      label: "Long text",
      description: "A long title in the body wraps; the buttons stay full width.",
      props: {
        open: true,
        inline: true,
        tone: "danger",
        heading: "Remove this file?",
        body: "“Quarterly campaign measurement review for the regional marketing leadership offsite, final version with appendices” will be gone from your Library. What ExecEngine filled in from it stays.",
        confirm: "Remove",
        cancel: "Keep it",
        onConfirm: noop,
        onCancel: noop,
      },
    },
  ],
});
