/**
 * Read helpers over `prototype.config.ts`.
 *
 * Nothing else in the prototype should reach into the config directly — go
 * through here so route shapes and status defaults are defined once.
 */
import {
  prototypeConfig,
  type Concept,
  type ExperimentNavItem,
  type Flow,
  type NavChrome,
  type NavItem,
  type Status,
} from "@/prototype.config";

export type { Concept, ExperimentNavItem, Flow, NavChrome, NavItem, Status };

export const flows: readonly Flow[] = prototypeConfig.flows;

export const DEFAULT_STATUS: Status = "draft";

export const STATUS_LABELS: Record<Status, string> = {
  draft: "Draft",
  "in-review": "In review",
  approved: "Approved",
};

export const STATUS_ORDER: readonly Status[] = ["draft", "in-review", "approved"];

/** A concept's status, applying the `draft` default. */
export function conceptStatus(concept: Concept): Status {
  return concept.status ?? DEFAULT_STATUS;
}

export function getFlow(slug: string): Flow | undefined {
  return flows.find((flow) => flow.slug === slug);
}

export function getConcept(
  flowSlug: string,
  conceptSlug: string
): { flow: Flow; concept: Concept } | undefined {
  const flow = getFlow(flowSlug);
  const concept = flow?.concepts.find((item) => item.slug === conceptSlug);
  if (!flow || !concept) return undefined;
  return { flow, concept };
}

/** The page a concept shows: itself, or for an experimental page, the real
 *  page it starts from (`from`). */
export function conceptSource(
  flow: Flow,
  concept: Concept
): { flow: Flow; concept: Concept } | undefined {
  return concept.from ? getConcept(concept.from.flowSlug, concept.from.conceptSlug) : { flow, concept };
}

/** When a concept was archived: its own date, or its flow's. Undefined while current. */
export function archivedOn(flow: Flow, concept?: Concept): string | undefined {
  return concept?.archivedOn ?? flow.archivedOn;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-03" → "Archived Dec 3", the badge's words. */
export function archivedLabel(iso: string): string {
  const [, month, day] = iso.split("-").map(Number);
  return `Archived ${MONTHS[month - 1]} ${day}`;
}

/** Experiments, listed apart from the sprints. */
export function experimentalFlows(): Flow[] {
  return flows.filter((flow) => flow.experimental);
}

/** An experiment's own navigation. Each destination keeps the slug of the
 *  real flow its page starts from, so icons and the current item match the
 *  real navigation, but links to the experiment's page. */
export function experimentNav(flow: Flow): NavDestination[] {
  return (flow.nav ?? []).flatMap((item) => {
    const concept = flow.concepts.find((c) => c.slug === item.conceptSlug);
    if (!concept) return [];
    return [
      {
        label: item.label,
        href: conceptHref(flow.slug, concept.slug),
        flowSlug: concept.from?.flowSlug ?? flow.slug,
      },
    ];
  });
}

/** The experiment a path is inside, if any: `/lite/plan` is inside Lite. */
export function experimentForPath(pathname: string): Flow | undefined {
  const flow = getFlow(pathname.split("/").filter(Boolean)[0] ?? "");
  return flow?.experimental ? flow : undefined;
}

/** The real page a path shows: an experiment's page reads as the page it
 *  starts from (`/lite/home` as `/homepage/concept-4b`), anything else as
 *  itself. For the dock's pickers, which show only on certain pages. */
export function realPathFor(pathname: string): string {
  const experiment = experimentForPath(pathname);
  if (!experiment) return pathname;
  const conceptSlug = pathname.split("/").filter(Boolean)[1];
  const from = experiment.concepts.find((c) => c.slug === conceptSlug)?.from;
  return from ? conceptHref(from.flowSlug, from.conceptSlug) : pathname;
}

/** Where a product link goes inside an experiment: the experiment's page that
 *  starts from that page (`from`), keeping any query and hash. A link with
 *  no such page, because it was cut or is not a product page, comes back
 *  unchanged. */
export function experimentHref(experiment: Flow, href: string): string {
  const match = href.match(/^\/([^/?#]+)\/([^/?#]+)(.*)$/);
  if (!match || match[1] === experiment.slug) return href;
  const [, flowSlug, conceptSlug, rest] = match;
  const page = experiment.concepts.find(
    (c) => c.from?.flowSlug === flowSlug && c.from.conceptSlug === conceptSlug
  );
  return page ? `/${experiment.slug}/${page.slug}${rest}` : href;
}

/** Route convention: /<flow-slug>/<concept-slug>. Defined once, here. */
export function conceptHref(flowSlug: string, conceptSlug: string): string {
  return `/${flowSlug}/${conceptSlug}`;
}

/** Where a flow points when linked as a whole: its first concept. */
export function flowHref(flow: Flow): string | undefined {
  const first = flow.concepts[0];
  return first ? conceptHref(flow.slug, first.slug) : undefined;
}

/** Every route the manifest declares — feeds `generateStaticParams`. */
export function allConceptParams(): { flow: string; concept: string }[] {
  return flows.flatMap((flow) =>
    flow.concepts.map((concept) => ({ flow: flow.slug, concept: concept.slug }))
  );
}

/** One destination in a navigation, resolved to where it links. */
export interface NavDestination {
  label: string;
  href: string;
  flowSlug: string;
}

/** Nav items resolved to hrefs, skipping any whose flow has no concepts yet. */
export function resolveNav(items: readonly NavItem[]): NavDestination[] {
  return items.flatMap((item) => {
    const flow = getFlow(item.flowSlug);
    const href = flow && flowHref(flow);
    return href ? [{ label: item.label, href, flowSlug: flow.slug }] : [];
  });
}

export function navForChrome(chrome: NavChrome): NavDestination[] {
  if (chrome === "app") return resolveNav(prototypeConfig.appNav);
  if (chrome === "enterprise") return resolveNav(prototypeConfig.enterpriseNav);
  return [];
}

/** Flows grouped by sprint, in sprint order — how the hub lists them. */
export function flowsBySprint(): { sprint: number; flows: Flow[] }[] {
  const grouped = new Map<number, Flow[]>();
  for (const flow of flows) {
    if (flow.experimental) continue;
    const bucket = grouped.get(flow.sprint);
    if (bucket) bucket.push(flow);
    else grouped.set(flow.sprint, [flow]);
  }
  return [...grouped.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([sprint, list]) => ({ sprint, flows: list }));
}

/** Concepts kept for a later version (`savedFor`), grouped by that version
 *  in order: the hub lists them in a section of their own after the sprints
 *  (Kate, 2026-10-26), not under their flow. Their routes are unchanged. */
export function savedForLater(): { version: string; items: { flow: Flow; concept: Concept }[] }[] {
  const grouped = new Map<string, { flow: Flow; concept: Concept }[]>();
  for (const flow of flows) {
    for (const concept of flow.concepts) {
      if (!concept.savedFor) continue;
      const bucket = grouped.get(concept.savedFor);
      if (bucket) bucket.push({ flow, concept });
      else grouped.set(concept.savedFor, [{ flow, concept }]);
    }
  }
  return [...grouped.entries()]
    .sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true }))
    .map(([version, items]) => ({ version, items }));
}
