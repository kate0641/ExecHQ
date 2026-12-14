import { defineComponentStates } from "@/components/types";
import { FILL_FROM_FILE, filesPhrase } from "@/mock/desktop";
import { FillFromFile } from "./FillFromFile";

const noop = () => {};
const base = { status: "empty" as const, onChoose: noop, onUpdate: noop, onRemove: noop, onSave: noop, onCancel: noop, labels: FILL_FROM_FILE };
const NAMES = ["Resume.pdf", "LinkedIn profile 1.png", "LinkedIn profile 2.png"];
const files = NAMES.map((name) => ({ name, href: "#" }));
const all = filesPhrase(NAMES);
const filled = { ...base, status: "filled" as const, files, readFrom: all };
const updating = { ...base, status: "updating" as const, files };

export const fillFromFileStates = defineComponentStates({
  name: "FillFromFile",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A callout over Who you are on Presence, about her resume and LinkedIn screenshots. With none yet, it offers to take one and fill in her core strengths and leadership impact. With some (onboarding reads what she uploads, so she lands here) it says it filled those in from them, lists them, each a link to it in her Content Library, and offers Update. Updating, each file has an × and Add another brings in a new one; Save keeps the change, in her Library too, and fills in again from what's left, and Cancel leaves them as they were.",
  component: FillFromFile,
  notApplicable: {
    disabled: "Choosing a file and updating are always open to her.",
    error: "In the prototype nothing is read, so nothing can fail.",
    active: "The buttons and links show their own pressed states in Button and TextLink.",
  },
  variants: [
    { label: "Default — filled in from her onboarding files", props: filled },
    { label: "Empty — no resume or screenshots yet", props: base },
    { label: "Filled — from one screenshot", props: { ...filled, files: files.slice(1, 2), readFrom: NAMES[1] } },
    { label: "Updating — her files, each with an ×", props: updating },
    { label: "Updating — an old file out, a new one in", props: { ...updating, files: [...files.slice(1), { name: "Resume 2026.pdf", href: "#" }] } },
    { label: "Updating — every file taken out", props: { ...updating, files: [] } },
    { label: "Loading — reading her files", props: { ...base, files, status: "reading" as const, readFrom: all } },
    {
      label: "Long text",
      props: {
        ...filled,
        files: [{ name: "Maya Chen — resume, marketing leadership, updated November 2026 (final v3).pdf", href: "#" }],
        readFrom: "Maya Chen — resume, marketing leadership, updated November 2026 (final v3).pdf",
      },
    },
    { label: "Choose — hover", props: { ...base, demo: "hover" as const } },
    { label: "Choose — focus", props: { ...base, demo: "focus" as const } },
    { label: "Edit — focus", props: { ...filled, demo: "focus" as const } },
    { label: "Save — focus", props: { ...updating, demo: "focus" as const } },
    { label: "Remove — hover", props: { ...updating, demo: "remove-hover" as const } },
    { label: "Remove — focus", props: { ...updating, demo: "remove-focus" as const } },
  ],
});
