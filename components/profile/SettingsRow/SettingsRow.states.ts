import { defineComponentStates } from "@/components/types";
import { PROFILE_COPY } from "@/mock/profile";
import { SettingsRow } from "./SettingsRow";

const R = PROFILE_COPY.rows;
const noop = () => {};

export const settingsRowStates = defineComponentStates({
  name: "SettingsRow",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "One row of a SettingsGroup. Opens a detail (the detail pane beside the list), does something at once, shows a value, or holds a Switch.",
  component: SettingsRow,
  notApplicable: {
    error: "A row reports no error itself; the detail it opens shows its own.",
    disabled: "Every row the product shows can be used.",
  },
  variants: [
    { label: "Opens a detail — default", props: { icon: "bell", label: R.notifications, value: R.notificationsValue(2), onOpen: noop } },
    { label: "Opens a detail — hover", props: { icon: "bell", label: R.notifications, value: R.notificationsValue(2), onOpen: noop, className: "is-hover" } },
    { label: "Opens a detail — focus", props: { icon: "bell", label: R.notifications, value: R.notificationsValue(2), onOpen: noop, className: "is-focus" } },
    { label: "Opens a detail — active", props: { icon: "bell", label: R.notifications, value: R.notificationsValue(2), onOpen: noop, className: "is-active" } },
    {
      label: "Current in the web pane — selected",
      description: "On web, the row whose detail is showing beside the list.",
      props: { icon: "bell", label: R.notifications, value: R.notificationsValue(2), onOpen: noop, current: true },
    },
    {
      label: "Without an icon",
      description: "The You group's rows carry no icon.",
      props: { label: R.direction, value: R.directionValue, onOpen: noop },
    },
    { label: "Without a value — none", props: { icon: "download", label: R.export, onOpen: noop } },
    { label: "Action — default", description: "Does something at once, such as a download, so it has no chevron.", props: { kind: "action", icon: "download", label: R.export, value: R.exportValue, onAction: noop } },
    {
      label: "Action — loading",
      description: "Working: the value says so and the row is held, keeping focus, until it finishes.",
      props: { kind: "action", icon: "download", label: R.export, value: "Requesting…", onAction: noop, busy: true },
    },
    { label: "Read only", props: { kind: "static", icon: "mail", label: "Email", value: "maya.chen@example.com" } },
    {
      label: "Read only, read aloud differently",
      description: "What shows would read badly (masked dots), so a screen reader hears its own wording.",
      props: { kind: "static", label: "Access code", value: "•••• •••• 7Q2K", valueLabel: "ending 7Q2K" },
    },
    {
      label: "Switch — on",
      props: { kind: "switch", icon: "bell", label: "Quiet hours", description: "No emails from 9pm to 7am. They are sent when quiet hours end.", checked: true, onChange: noop },
    },
    {
      label: "Switch — off",
      props: { kind: "switch", icon: "bell", label: "Quiet hours", description: "Off. Emails can arrive at any hour.", checked: false, onChange: noop },
    },
    {
      label: "A long value is cut short",
      props: { icon: "globe", label: "Website", value: "maya-chen-marketing-leadership.example.com", onOpen: noop },
    },
  ],
});
