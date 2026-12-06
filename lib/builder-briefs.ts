/**
 * Builder briefs.
 *
 * The agent's background for each Playbook builder: what it makes, what it
 * knows and asks, the draft section by section, how it changes, how it is
 * used and followed up, and how the agent behaves. Every builder's brief has
 * the same sections, because the four share one workflow and differ only in
 * what they ask and make. Reference pages like the plan briefs, not product
 * screens. One markdown file per brief in `/builders`, read at build time on
 * the server and drawn by the spec renderer.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface BuilderBriefEntry {
  slug: string;
  /** The builder's name, or the shared page's title. */
  title: string;
  /** What it makes, for the builders. */
  makes?: string;
  description: string;
  /** Superseded: the day it was archived (ISO date). It still opens. */
  archivedOn?: string;
}

/** In reading order, all archived: the Main Hub's Pitch Builder (3 Dec) first, then the shared
 *  rules and the four builders of the Playbook artifact flow. */
export const BUILDER_BRIEFS: readonly BuilderBriefEntry[] = [
  {
    slug: "growth-advisor-pitch",
    archivedOn: "2026-12-06",
    title: "Pitch Builder, in the Growth Advisor",
    makes: "Posts, talk and panel proposals, guest pitches and press comments",
    description: "ExecEngine's Pitch Builder: six choices, her perspective, then a full piece written from what it knows about her, revised in place.",
  },
  {
    slug: "shared",
    archivedOn: "2026-12-03",
    title: "Rules for every builder",
    description: "The one workflow all four share, the three kinds of wording in a draft, changing and versions, the Loop, the library, and how the agent behaves in every builder.",
  },
  {
    slug: "positioning",
    archivedOn: "2026-12-03",
    title: "Positioning Builder",
    makes: "Positioning statement, bios and leadership narrative",
    description: "Who she is, the value she creates and where she is headed, in forms she can reuse.",
  },
  {
    slug: "pitch",
    archivedOn: "2026-12-03",
    title: "Pitch Builder",
    makes: "Pitches for speaking, podcasts and press",
    description: "A sendable pitch with subject lines and its follow-up.",
  },
  {
    slug: "situation-brief",
    archivedOn: "2026-12-03",
    title: "Situation Brief",
    makes: "A one-page brief for a moment that matters",
    description: "What she wants from a review, negotiation or hard conversation, what she will say, and what they will ask.",
  },
  {
    slug: "thought-leadership",
    archivedOn: "2026-12-03",
    title: "Thought Leadership Builder",
    makes: "LinkedIn posts and articles",
    description: "Her point of view in public, from her own idea, a plan move or a Briefing read.",
  },
];

export interface BuilderBrief extends BuilderBriefEntry {
  /** Path shown on the page so the file is easy to find and open. */
  path: string;
  /** File contents, or null when the brief isn't written yet. */
  content: string | null;
}

const BUILDERS_DIR = join(process.cwd(), "builders");

export function getBuilderBrief(slug: string): BuilderBrief | undefined {
  const entry = BUILDER_BRIEFS.find((brief) => brief.slug === slug);
  if (!entry) return undefined;
  const path = `builders/${slug}.md`;
  try {
    return { ...entry, path, content: readFileSync(join(BUILDERS_DIR, `${slug}.md`), "utf8").trim() };
  } catch {
    return { ...entry, path, content: null };
  }
}
