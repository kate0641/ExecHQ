import type { ArtifactKind } from "@/mock/loop";

/** A draft she wrote in the Growth Advisor and saved to her Content Library. */
export interface WrittenItem {
  id: string;
  /** A post files under Posts, a pitch under Pitches. */
  kind: Extract<ArtifactKind, "pitch" | "thought-leadership">;
  title: string;
  /** What it is for and who it goes to, when it is a pitch. */
  forLine?: string;
  paragraphs: readonly string[];
  savedOn: string;
}
