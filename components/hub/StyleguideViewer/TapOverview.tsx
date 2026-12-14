"use client";

import { useState } from "react";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { ChipGroup } from "@/components/form/ChipGroup";
import { MicButton } from "@/components/form/MicButton";
import { ToggleGroup } from "@/components/form/ToggleGroup";
import { Button } from "@/components/primitives/Button";
import { CloseButton } from "@/components/primitives/CloseButton";
import { TextLink } from "@/components/primitives/TextLink";

/**
 * Buttons do, chips choose. Everything she can tap, one row per family, from the real components, so a screen's control can be
 * checked against the whole set at a glance. Anything on a screen that matches none of these rows is
 * drawn by hand there and should be linked to one.
 */
export function TapOverview() {
  const [picked, setPicked] = useState<string[]>(["Picked"]);
  const [view, setView] = useState("week");
  const [mic, setMic] = useState(false);
  const rows = [
    { name: "Primary button", job: "The one main action on a screen or card. Yellow fill.", node: <Button>Get started</Button> },
    { name: "Secondary button", job: "Every other action. Light blue fill.", node: <Button variant="secondary">Log what happened</Button> },
    { name: "Danger button", job: "Confirming something that can't be undone. Red fill.", node: <Button variant="danger">Delete</Button> },
    { name: "Ghost button", job: "A minor action that reads as a link (Cancel). No fill.", node: <Button variant="ghost">Cancel</Button> },
    { name: "Text link", job: "Going somewhere: View all, More details. Underlined.", node: <TextLink href="#buttons">View all</TextLink> },
    {
      name: "Choice chips",
      job: "Picking answers from a set (one or several). White with a thin edge; navy once picked. ChipGroup.",
      node: <ChipGroup label="Choice chips" labelHidden options={["Picked", "Not picked"]} value={picked} onChange={setPicked} />,
    },
    {
      name: "Quick replies",
      job: "Tap-to-answer in a chat: choosing one sends it. Same chip as above. QuickReplies.",
      node: <QuickReplies label="Quick replies" replies={[{ label: "Yes, it landed" }, { label: "Not yet", quiet: true }]} onChoose={() => undefined} />,
    },
    {
      name: "Toggle",
      job: "Switching between views of the same thing. ToggleGroup.",
      node: (
        <ToggleGroup
          label="Toggle"
          labelHidden
          options={[
            { value: "week", label: "Week" },
            { value: "month", label: "Month" },
          ]}
          value={view}
          onChange={setView}
        />
      ),
    },
    {
      name: "Icon buttons",
      job: "Close a pop-up; dictate into a field. CloseButton, MicButton.",
      node: (
        <span className="tap-overview__pair">
          <CloseButton label="Close" />
          <MicButton listening={mic} onToggle={() => setMic(!mic)} />
        </span>
      ),
    },
  ];
  return (
    <dl className="tap-overview">
      {rows.map((row) => (
        <div key={row.name} className="tap-overview__row">
          <dt className="tap-overview__name">{row.name}</dt>
          <dd className="tap-overview__job">{row.job}</dd>
          <dd className="tap-overview__sample">{row.node}</dd>
        </div>
      ))}
    </dl>
  );
}

export default TapOverview;
