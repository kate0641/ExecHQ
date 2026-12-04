import { addDays } from "@/lib/loop";
import type { LoopDate } from "@/lib/loop";
import type { ArtifactKind } from "@/mock/loop";
import { OPPORTUNITIES, PITCH_BUILDER as B, pitchDraft, type PitchInputs } from "@/mock/eric";

/** What the builder held when she saved, so the draft reopens in the Growth Advisor as she left it. */
export interface WrittenInputs {
  mode: "post" | "pitch";
  /** The opportunity she came from Insights with, if any. */
  from?: string;
  /** Who a pitch is for, in her words. */
  who: string;
  perspective: string;
  theme: string;
  tone: string;
  format: string;
  /** Who reads it; null means the usual one for where it is going. */
  audience: string | null;
}

/** A draft she wrote in the Growth Advisor and saved to her Content Library. */
export interface WrittenItem {
  id: string;
  /** A post files under Posts, a pitch under Pitches. */
  kind: Extract<ArtifactKind, "pitch" | "thought-leadership">;
  title: string;
  /** What it is for and who it goes to: a pitch's opportunity or person, or the article a post replies to. */
  forLine?: string;
  paragraphs: readonly string[];
  savedOn: LoopDate;
  inputs: WrittenInputs;
}

/** One sample, written by the same builder she uses, so it reads like hers and reopens the same way. */
function sample(id: string, savedOn: LoopDate, inputs: WrittenInputs, draft: Omit<PitchInputs, "theme" | "tone" | "format" | "audience" | "perspective">): WrittenItem {
  const opp = OPPORTUNITIES.find((o) => o.id === inputs.from);
  const written = pitchDraft({ ...draft, theme: inputs.theme, tone: inputs.tone, format: inputs.format, audience: inputs.audience ?? "", perspective: inputs.perspective });
  return {
    id,
    kind: inputs.mode === "pitch" ? "pitch" : "thought-leadership",
    title: written.title,
    forLine: opp ? `${opp.name} · ${B.forTo(opp.contact.person ?? opp.contact.route)}` : inputs.mode === "pitch" ? inputs.who : undefined,
    paragraphs: written.paragraphs,
    savedOn,
    inputs,
  };
}

/** What she wrote before today: a post and two pitches, newest first. */
export function sampleWritten(today: LoopDate): WrittenItem[] {
  return [
    sample(
      "written-sample-post",
      addDays(today, -4),
      {
        mode: "post",
        who: "",
        perspective: "The plan is where scope gets decided, not the org chart.",
        theme: "Leading through change",
        tone: "Plain",
        format: "Story",
        audience: "Marketing leaders",
      },
      { target: "LinkedIn post" },
    ),
    sample(
      "written-sample-podcast",
      addDays(today, -6),
      {
        mode: "pitch",
        from: "marketing-leaders-podcast",
        who: "",
        perspective: "Turning a team around starts with reporting the bad numbers first, and plainly.",
        theme: "Lessons from a turnaround",
        tone: "Warm",
        format: "Guest pitch",
        audience: "Event and show hosts",
      },
      { target: "Shows", outlet: "The Marketing Leaders podcast" },
    ),
    sample(
      "written-sample-talk",
      addDays(today, -9),
      {
        mode: "pitch",
        who: "The organisers of a marketing conference",
        perspective: "Most people in my field get this wrong: we count clicks because they are easy, not because they matter.",
        theme: "Measuring what campaigns really do",
        tone: "Confident",
        format: "Talk abstract",
        audience: "Marketing leaders",
      },
      { target: "Stages" },
    ),
  ];
}
