import { defineComponentStates } from "@/components/types";
import { FILL_FROM_FILE, filesPhrase } from "@/mock/eric";
import { FillFromFile } from "./FillFromFile";

const noop = () => {};
const base = { status: "idle" as const, onChoose: noop, onFill: noop, onUndo: noop, onRemove: noop, onRestore: noop, labels: FILL_FROM_FILE };
const NAMES = ["Resume.pdf", "LinkedIn profile 1.png", "LinkedIn profile 2.png"];
const files = NAMES.map((name) => ({ name, href: "#" }));
const all = filesPhrase(NAMES);

export const fillFromFileStates = defineComponentStates({
  name: "FillFromFile",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A callout over Who you are on Presence, about her resume and LinkedIn screenshots. With none yet, it offers to take one and fill in her core strengths and leadership impact. Once she has some, it lists them, each a link to it in her Content Library, with Fill in from these and Add another, and an × after each to take it out (from her Content Library too); what she took out is said in its place with Undo. It says when it is reading, then names what it read and offers Undo.",
  component: FillFromFile,
  notApplicable: {
    disabled: "Choosing a file is always open to her.",
    error: "In the prototype nothing is read, so nothing can fail.",
    active: "The buttons and links show their own pressed states in Button and TextLink.",
  },
  variants: [
    { label: "Empty — no resume or screenshots yet", props: base },
    { label: "Added — resume and screenshots, not used yet", props: { ...base, files } },
    { label: "Added — one screenshot", props: { ...base, files: files.slice(1, 2) } },
    { label: "Removed — an old file taken out, with Undo", props: { ...base, files: files.slice(1), lastRemoved: "Resume.pdf" } },
    { label: "Removed — the last file, back to the offer", props: { ...base, lastRemoved: "LinkedIn profile.png" } },
    { label: "Loading — reading her files", props: { ...base, files, status: "reading" as const, readFrom: all } },
    { label: "Loading — reading a new file", props: { ...base, files: [...files, { name: "Review 2026.pdf", href: "#" }], status: "reading" as const, readFrom: "Review 2026.pdf" } },
    { label: "Filled — from her resume and screenshots", props: { ...base, files, status: "filled" as const, readFrom: all } },
    { label: "Filled — from a screenshot, no other files", props: { ...base, files: [{ name: "LinkedIn profile.png", href: "#" }], status: "filled" as const, readFrom: "LinkedIn profile.png" } },
    {
      label: "Long text",
      props: {
        ...base,
        files: [{ name: "Maya Chen — resume, marketing leadership, updated November 2026 (final v3).pdf", href: "#" }],
        status: "filled" as const,
        readFrom: "Maya Chen — resume, marketing leadership, updated November 2026 (final v3).pdf",
      },
    },
    { label: "Choose — hover", props: { ...base, demo: "hover" as const } },
    { label: "Choose — focus", props: { ...base, demo: "focus" as const } },
    { label: "Fill in from these — focus", props: { ...base, files, demo: "focus" as const } },
    { label: "Remove — hover", props: { ...base, files, demo: "remove-hover" as const } },
    { label: "Remove — focus", props: { ...base, files, demo: "remove-focus" as const } },
  ],
});
