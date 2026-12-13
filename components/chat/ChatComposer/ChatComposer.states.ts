import { defineComponentStates } from "@/components/types";
import { CHAT_C2 } from "@/mock/onboarding";
import { ChatComposer } from "./ChatComposer";

const noop = () => {};

export const chatComposerStates = defineComponentStates({
  name: "ChatComposer",
  group: "form controls",
  status: "draft",
  flows: ["execengine-mvp", "admin-mvp"],
  description:
    "The chat's message field, pinned to the foot: type or speak, then send. Disabled while ExecEngine is writing. Send stays disabled until there is something to send.",
  component: ChatComposer,
  variants: [
    { label: "Empty", props: { value: "", onChange: noop, onSend: noop, placeholder: CHAT_C2.emailPlaceholder } },
    {
      label: "With voice, typed",
      props: {
        value: "Reach the C-suite within three years",
        onChange: noop,
        onSend: noop,
        voice: { listening: false, onToggle: noop },
      },
    },
    {
      label: "Listening",
      props: { value: "I want to move from", onChange: noop, onSend: noop, voice: { listening: true, onToggle: noop } },
    },
    { label: "Disabled", description: "While ExecEngine is writing.", props: { value: "", onChange: noop, onSend: noop, disabled: true } },
    {
      label: "Sending held, still typeable",
      description: "The advisor's sheet while he replies: the box looks as usual and takes typing; only send rests.",
      props: { value: "What about next week?", onChange: noop, onSend: noop, holdSend: true },
    },
    {
      label: "With attach",
      description: "Only while a file is being asked for: the LinkedIn spreadsheet.",
      props: {
        value: "",
        onChange: noop,
        onSend: noop,
        voice: { listening: false, onToggle: noop },
        attach: { label: CHAT_C2.signals.attach, onAttach: noop },
      },
    },
  ],
});
