import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { MenuBar } from "./MenuBar";

const base = {
  menu: { id: "menu-bar-demo-button", controls: "menu-bar-demo-panel", expanded: false, label: "Open the menu", onClick: () => {} },
  home: { href: "#", label: "ExecEngine home" },
  me: { href: "#", label: "Profile and settings", initials: "MR" },
};

export const menuBarStates = defineComponentStates({
  name: "MenuBar",
  group: "navigation",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The slim bar at the top of every signed-in page on the tablet and phone: the menu button on the left, the logo in the middle, her initials on the right for Profile. It steps aside as she scrolls down and drops back in as she scrolls up or anything on it takes focus.",
  component: MenuBar,
  notApplicable: {
    active: "Its buttons have no pressed style; the drawer opening is the feedback.",
    disabled: "The menu, the logo and Profile always work.",
    loading: "Nothing on it waits.",
    error: "Nothing on it can fail.",
    empty: "It always has the menu and the logo.",
    filled: NOT_AN_INPUT,
    "long text": "It holds a logo and two initials, never text that could run long.",
  },
  variants: [
    { label: "Default", props: base },
    { label: "Menu — hover", props: { ...base, demo: "hover" as const } },
    { label: "Menu — focus", props: { ...base, demo: "focus" as const } },
    { label: "On Profile", description: "Her initials ringed: she is on Profile.", props: { ...base, me: { ...base.me, current: true } } },
  ],
});
