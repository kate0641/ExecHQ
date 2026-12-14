import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { PAGE_NOTE_COPY } from "@/mock/desktop";
import { PageNote } from "./PageNote";

const noop = () => {};
const saved = {
  tone: "success" as const,
  icon: "success" as const,
  title: PAGE_NOTE_COPY.saved.title,
  action: { label: PAGE_NOTE_COPY.saved.link, href: "#" },
  dismissLabel: PAGE_NOTE_COPY.dismiss,
  onDismiss: noop,
};
const win = {
  tone: "win" as const,
  icon: "star" as const,
  title: "A win to add",
  body: "Your guest spot on The Marketing Leaders podcast is confirmed. Add it to your Signal Picture so your momentum shows it.",
  action: { label: "Add the win", onClick: noop },
  dismissLabel: PAGE_NOTE_COPY.dismiss,
  onDismiss: noop,
};

export const pageNoteStates = defineComponentStates({
  name: "PageNote",
  group: "feedback",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A small note at the top of a page, in the page rather than over it: an icon, a line in bold, maybe a line under it, one link and an X. Light green for something done; good news to act on in brand green, white on it, like SuccessToast's bar. Each has its own icon. It stays until she closes it or follows its link, never takes focus, and is announced politely. For a win to add, at the top of Home; something kept (a draft, a save to her library or Upcoming) is SuccessToast's green bar.",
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
