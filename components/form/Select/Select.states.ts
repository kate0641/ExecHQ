import { defineComponentStates } from "@/components/types";
import { Select } from "./Select";

const TONES = ["Plain", "Confident", "Bold", "Warm", "Personal"];

export const selectStates = defineComponentStates({
  name: "Select",
  group: "form controls",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "A drop-down of choices on the platform's own select, dressed as the text field. First used for the Pitch Builder's theme, tone, format and audience in Growth Advisor (Eric 12/2).",
  component: Select,
  notApplicable: {
    active: "A select has no pressed state; focus covers it.",
    loading: "Its choices are always known.",
  },
  variants: [
    { label: "Default", props: { label: "Tone", options: TONES } },
    { label: "Empty: Choose one", props: { label: "Tone", options: TONES, placeholder: "Choose one", defaultValue: "" } },
    { label: "Hover", props: { label: "Tone", options: TONES, className: "is-hover" } },
    { label: "Focus", props: { label: "Tone", options: TONES, className: "is-focus" } },
    { label: "Chosen", props: { label: "Tone", options: TONES, placeholder: "Choose one", defaultValue: "Confident" } },
    { label: "With hint", props: { label: "Tone", options: TONES, hint: "How the draft should sound." } },
    { label: "Error", props: { label: "Tone", options: TONES, placeholder: "Choose one", defaultValue: "", error: "Choose a tone." } },
    {
      label: "Long text: a long choice is cut at the chevron",
      props: { label: "Theme", options: ["Measuring what campaigns really do, and what they don’t", "Where AdTech is heading"], defaultValue: "Measuring what campaigns really do, and what they don’t" },
    },
    { label: "Disabled: Format before where it's going", props: { label: "Format", options: [], placeholder: "Choose where it’s going first", disabled: true } },
  ],
});
