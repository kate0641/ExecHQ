import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { MenuDrawer } from "./MenuDrawer";

const base = {
  id: "menu-drawer-demo",
  label: "Menu",
  closeLabel: "Close the menu",
  items: [
    { id: "home", href: "#", label: "Home", icon: "home" as const },
    { id: "insights", href: "#", label: "Insights & Opportunities", icon: "lightbulb" as const },
    { id: "presence", href: "#", label: "Presence & Signal Data", icon: "trend-up" as const },
    { id: "advisor", href: "#", label: "Workshop", icon: "spark" as const },
  ],
  currentId: "insights",
  shown: true,
  inline: true,
  onClose: () => {},
};

export const menuDrawerStates = defineComponentStates({
  name: "MenuDrawer",
  group: "navigation",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "The drawer the menu button opens, from the left over a scrim: the logo, a close button and the pages, with the page showing marked. It is modal: focus moves in and stays inside, Escape closes it, and the page behind goes inert. Shown in place here.",
  component: MenuDrawer,
  notApplicable: {
    active: "Its links have no pressed style; the page changing is the feedback.",
    disabled: "Every page in it can be opened.",
    loading: "The list is fixed; nothing to wait for.",
    error: "Nothing in it can fail.",
    empty: "It always lists the pages.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — open, on Insights", props: base },
    { label: "Link — hover", props: { ...base, demo: "hover" as const } },
    { label: "Link — focus", props: { ...base, demo: "focus" as const } },
    { label: "Long text", props: { ...base, items: [...base.items, { id: "long", href: "#", label: "Your conversations with the advisor, saved and searchable", icon: "spark" as const }] } },
  ],
});
