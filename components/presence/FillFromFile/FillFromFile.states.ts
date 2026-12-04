import { defineComponentStates } from "@/components/types";
import { FILL_FROM_FILE } from "@/mock/eric";
import { FillFromFile } from "./FillFromFile";

const noop = () => {};
const base = { status: "idle" as const, onChoose: noop, onUndo: noop, labels: FILL_FROM_FILE };

export const fillFromFileStates = defineComponentStates({
  name: "FillFromFile",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A callout on Presence, over Core Strengths and Leadership Impact: share a screenshot, a resume or a review and ExecEngine fills those two cards in from it. It says when it is reading the file, then names it and offers Undo.",
  component: FillFromFile,
  notApplicable: {
    disabled: "Choosing a file is always open to her.",
    error: "In the prototype nothing is read, so nothing can fail.",
    empty: "With nothing chosen it is the offer itself: Default.",
    active: "The button and Undo show their own pressed states in Button and TextLink.",
  },
  variants: [
    { label: "Default", props: base },
    { label: "Loading — reading the file", props: { ...base, status: "reading" as const, fileName: "LinkedIn profile.png" } },
    { label: "Filled — from a screenshot", props: { ...base, status: "filled" as const, fileName: "LinkedIn profile.png" } },
    {
      label: "Long text",
      props: { ...base, status: "filled" as const, fileName: "Maya Chen — resume, marketing leadership, updated November 2026 (final v3).pdf" },
    },
    { label: "Choose — hover", props: { ...base, demo: "hover" as const } },
    { label: "Choose — focus", props: { ...base, demo: "focus" as const } },
  ],
});
