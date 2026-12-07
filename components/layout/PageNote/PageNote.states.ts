import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { PAGE_NOTE_COPY } from "@/mock/eric";
import { PageNote } from "./PageNote";

const noop = () => {};
const saved = {
  tone: "success" as const,
  icon: "success" as const,
  title: PAGE_NOTE_COPY.saved.title,
  action: { label: PAGE_NOTE_COPY.saved.link, href: "#" },
  dismissLabel: PAGE_NOTE_COPY.dismiss,
  onDismiss: noop,
  inPlace: true,
};
const win = {
  tone: "win" as const,
  icon: "star" as const,
  title: "A win to add",
  body: "Your guest spot on The Marketing Leaders podcast is confirmed. Add it to your Signal Picture so your momentum shows it.",
  action: { label: "Add the win", onClick: noop },
  dismissLabel: PAGE_NOTE_COPY.dismiss,
  onDismiss: noop,
  inPlace: true,
};

export const pageNoteStates = defineComponentStates({
  name: "PageNote",
  group: "feedback",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A note that flies in at the foot of the screen she is looking at, wherever she is on the page: an icon, a line in bold, maybe a line under it, one link and an X. Green for something done, gold for good news to act on, each with its own icon. It goes on its own after a few seconds, waiting while the pointer or focus is on it, never takes focus, and is announced politely. For a draft saved and a win to add. Drawn in place here.",
  component: PageNote,
  notApplicable: {
    disabled: "Its link and X always work.",
    loading: "It says something that has already happened.",
    error: "It only says good news; nothing on it can fail.",
    empty: "It only shows when there is something to say.",
    active: "Its link shows TextLink's pressed state.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — draft saved", props: saved },
    { label: "A win to add", props: win },
    {
      label: "Long text",
      props: {
        ...win,
        title: "Your pitch to The Retail Media and Commerce Marketing Leadership Summit for Regional Directors landed",
        body: "Add it to your Signal Picture so it counts toward your speaking opportunities and the next move it suggests.",
      },
    },
    { label: "Link — hover", props: { ...saved, demo: "hover" as const } },
    { label: "Link — focus", props: { ...saved, demo: "focus" as const } },
  ],
});
