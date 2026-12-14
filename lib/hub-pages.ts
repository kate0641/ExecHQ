/**
 * The prototype's own pages — the hub, and the showroom behind it.
 *
 * Declared here rather than in `prototype.config.ts` because these are not
 * product flows: they have no sprint, no concepts and no status. The hub's
 * navigation, its showroom cards and the slide-out panel all read from this
 * list, so adding a page is one entry here plus its route.
 *
 * Pages marked `showroom` exist only where the showroom is built (see
 * `lib/showroom.ts`). Where it is not, they are left out of every list, so
 * nothing links to a page that 404s there.
 */
import { SHOWROOM_ENABLED } from "@/lib/showroom";

export type HubPageKey = "hub" | "showroom" | "design-system" | "components" | "playground";

export interface HubPage {
  key: HubPageKey;
  href: string;
  /** Short label, for navigation. */
  label: string;
  /** Full page title. */
  title: string;
  description: string;
  /** Locks the viewport toggle to web width, as `webOnly` does for a flow. */
  webOnly?: boolean;
  /** Part of the showroom, so built only where the showroom is on. */
  showroom?: boolean;
}

const ALL_HUB_PAGES: readonly HubPage[] = [
  {
    key: "hub",
    href: "/",
    label: "File hub",
    title: "File hub",
    webOnly: true,
    description:
      "Every flow and concept page in the prototype, with its status and its interaction spec.",
  },
  {
    key: "showroom",
    href: "/showroom",
    label: "Showroom",
    title: "Showroom",
    webOnly: true,
    showroom: true,
    description:
      "The private workspace for designing ExecEngine: the design system, every component in every state, and a playground for stepping through flows.",
  },
  {
    key: "design-system",
    href: "/showroom/design-system",
    label: "Design system",
    title: "Design system",
    webOnly: true,
    showroom: true,
    description:
      "Colour, type, spacing, surfaces, radii, shadows and borders, with the real buttons and form fields. Read from styles/tokens.css.",
  },
  {
    key: "components",
    href: "/showroom/components",
    label: "Component catalogue",
    title: "Component catalogue",
    webOnly: true,
    showroom: true,
    description:
      "Every component, in every state, imported from /components. Searchable and filterable by status and flow.",
  },
  {
    key: "playground",
    href: "/showroom/playground",
    label: "Playground",
    title: "Playground",
    webOnly: true,
    showroom: true,
    description:
      "Step through each built flow on sample data and watch the screens change. No account and no real data.",
  },
];

/** Every page that exists in this build, in navigation order. */
export const HUB_PAGES: readonly HubPage[] = ALL_HUB_PAGES.filter(
  (page) => SHOWROOM_ENABLED || !page.showroom
);

/** The showroom's three rooms — everything in it except its own front page.
 *  Empty where the showroom is off. */
export const SHOWROOM_ROOMS: readonly HubPage[] = HUB_PAGES.filter(
  (page) => page.showroom && page.key !== "showroom"
);

/** The hub page a pathname belongs to, if any. */
export function getHubPageByPath(pathname: string): HubPage | undefined {
  // An interaction spec (`/specs/<flow>`), a plan brief (`/plans/<brief>`)
  // a builder brief (`/builders/<brief>`) and a dev handoff note
  // (`/handoff/<note>`) are pages of the hub: reference documents, never
  // drawn in a device frame.
  if (["/specs/", "/plans/", "/builders/", "/handoff/"].some((prefix) => pathname.startsWith(prefix))) return getHubPage("hub");
  return HUB_PAGES.find((page) => page.href === pathname);
}

export function getHubPage(key: HubPageKey): HubPage {
  const page = ALL_HUB_PAGES.find((item) => item.key === key);
  if (!page) throw new Error(`Unknown hub page: ${key}`);
  return page;
}

/** One interaction spec: its file is `specs/<slug>.md`, its page `/specs/<slug>`. */
export interface PageSpec {
  slug: string;
  name: string;
  /** The page's whole title, for a document that is not an interaction spec. Defaults to
   *  "<name>: interaction spec". */
  title?: string;
}

/** The MVP's visual spec: how every MVP page looks, beside the interaction specs. Listed under
 *  both MVPs, since it covers the member pages and the admin's. */
const VISUAL_SPEC: PageSpec = { slug: "mvp-visual", name: "Visual spec", title: "ExecEngine MVP: visual spec" };

/** The pages to review now, one row each in one table (option C): the page's name as its
 *  link, one line on what it is, its status and its interaction spec. Grouped as the ExecEngine MVP,
 *  then the Admin Dashboard MVP. Each row names a concept in the manifest; its status and link
 *  come from there. `specs` are its interaction specs for engineering, one per part of the page,
 *  each read from `specs/<slug>.md`; the hub links the written ones. The hub's table and the dock's
 *  panel both read this list. */
export const CURRENT_PAGES: readonly {
  title: string;
  rows: readonly { flow: string; concept: string; name: string; line: string; specs?: readonly PageSpec[] }[];
}[] = [
  {
    title: "ExecEngine MVP",
    rows: [
      { flow: "execengine-mvp", concept: "home",
        name: "ExecEngine MVP",
        line: "The Main Hub on the desktop and the Lite experiment on the tablet and phone, as one product.",
        specs: [
          { slug: "mvp-shared", name: "Shared behaviour and navigation" },
          { slug: "mvp-home", name: "Home" },
          { slug: "mvp-check-in", name: "Weekly check-in" },
          { slug: "mvp-log", name: "Log what happened" },
          { slug: "mvp-week-in-review", name: "Week in Review" },
          { slug: "mvp-insights", name: "Insights & Opportunities" },
          { slug: "mvp-workshop", name: "Workshop" },
          { slug: "mvp-presence", name: "Presence & Signal Data" },
          { slug: "mvp-library", name: "Content Library" },
          { slug: "mvp-profile", name: "Profile" },
          VISUAL_SPEC,
        ],
      },
      { flow: "execengine-mvp", concept: "onboarding", name: "Onboarding", line: "The Lite experiment\u2019s onboarding: Welcome, Account, then her north star. Ends on Home.", specs: [{ slug: "mvp-onboarding", name: "Onboarding" }] },
      { flow: "execengine-mvp", concept: "login", name: "Login", line: "How a member gets back in: emailed code, Google or Apple.", specs: [{ slug: "mvp-login", name: "Login" }] },
    ],
  },
  {
    title: "Admin Dashboard MVP",
    rows: [
      { flow: "admin-mvp", concept: "dashboard", name: "Admin Dashboard", line: "What the program admin sees: the cohort, never a person.", specs: [{ slug: "admin-mvp-dashboard", name: "Admin Dashboard" }, VISUAL_SPEC] },
      { flow: "admin-mvp", concept: "weekly-letter", name: "The weekly letter", line: "The dashboard as a Monday letter instead." },
      { flow: "admin-mvp", concept: "profile", name: "Admin profile", line: "The admin\u2019s own account, from the dashboard\u2019s header.", specs: [{ slug: "admin-mvp-profile", name: "Admin profile" }] },
      { flow: "admin-mvp", concept: "login", name: "Admin login", line: "How an admin gets back in: emailed code, Google or Apple.", specs: [{ slug: "admin-mvp-login", name: "Admin login" }] },
    ],
  },
];

/** Every interaction spec the current pages list, once each, for the spec pages' routes. */
export const PAGE_SPECS: readonly PageSpec[] = [
  ...new Map(CURRENT_PAGES.flatMap((group) => group.rows.flatMap((row) => row.specs ?? [])).map((item) => [item.slug, item])).values(),
];

