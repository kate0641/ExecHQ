import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { DropdownMenu, type MenuEntry } from "./DropdownMenu";

const noop = () => {};

/** Download choices, as the admin pages offer them. */
const downloads: MenuEntry[] = [
  { type: "item", id: "pdf", label: "PDF", onSelect: noop },
  { type: "item", id: "csv", label: "Spreadsheet (CSV)", onSelect: noop },
];

const base = { label: "Download", icon: "download" as const, entries: downloads };

export const dropdownMenuStates = defineComponentStates({
  name: "DropdownMenu",
  group: "form controls",
  status: "draft",
  flows: ["admin-mvp"],
  description:
    "A menu button and its floating panel, written from scratch to the ARIA menu-button pattern. Keyboard: Enter, Space or Down opens on the first item, Up on the last; Up and Down move, Home and End jump, a letter jumps to an item; Enter or Space chooses; Escape closes and returns focus to the button; Tab leaves. It flips to stay on the screen it opens in. Colours, hover, shadow and spacing come from the MENUS tokens.",
  component: DropdownMenu,
  notApplicable: {
    loading: "Its choices are given to it: there is nothing to wait for.",
    error: "Choosing only reports the choice: nothing can fail.",
    filled: NOT_AN_INPUT,
    disabled: "Every menu the product shows can be opened.",
  },
  variants: [
    { label: "Closed — default", props: base },
    { label: "Open", description: "Press the button, or Down, to try the keyboard.", props: { ...base, defaultOpen: true, inline: true } },
    { label: "Hover", props: { ...base, demo: "hover" } },
    { label: "Focus", props: { ...base, demo: "focus" } },
    { label: "Pressed", props: { ...base, demo: "active" } },
    { label: "Nothing to choose — empty", props: { ...base, entries: [] } },
    { label: "A long label wraps", props: { ...base, label: "Download this week's letter for your cohort" } },
  ],
});
