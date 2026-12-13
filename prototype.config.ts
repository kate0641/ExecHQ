/**
 * ExecEngine prototype — the manifest.
 *
 * This is the single source of truth. The file hub, the slide-out hub panel, the
 * navigation chrome and every route are generated from it.
 *
 * Adding a concept page is ONE entry in THIS file. If adding a page ever means
 * editing a route, a nav item and a hub link separately, the plumbing is broken.
 *
 * Status is changed by Kate only, and only when she says a page has passed final
 * review. Never promote a status on your own initiative.
 */

/** Review state of a concept page. Component status is tracked separately, in
 *  each component's `*.states.ts` file, because one component may appear across
 *  several flows at different stages. */
export type Status = "draft" | "in-review" | "approved";

/** Which navigation chrome a flow's pages render.
 *  - `minimal`    — logo and step context only (Onboarding, Login)
 *  - `app`        — the signed-in app chrome: top nav on web, tab bar on mobile
 *  - `enterprise` — the separate enterprise surface (web only) */
export type NavChrome = "minimal" | "app" | "enterprise";

export interface Concept {
  /** URL segment. Explicit, never derived from the title. */
  slug: string;
  title: string;
  /** Defaults to "draft" when omitted. Read via `conceptStatus()`. */
  status?: Status;
  /** One line shown under the concept in the hub. */
  summary?: string;
  /** Set aside, not chosen. It still opens, and the hub labels it
   *  "Scratched" in place of its status, until it is moved to the `scratch`
   *  branch and removed from `main`. Only Kate scratches a concept. */
  scratched?: boolean;
  /** Kept for a later version, not chosen and not scratched: the hub labels
   *  it "Saved for V2" (or whichever version) in place of its status, and it
   *  stays on `main`. Only Kate sets it. */
  savedFor?: string;
  /** Superseded: the day it was archived (ISO date). Its status is kept, so
   *  an approved page still reads Approved, with Archived beside it, and it
   *  still opens. On a flow it covers every concept. Only Kate archives. */
  archivedOn?: string;
  /** The page this one starts as: it takes that page's chrome, header and
   *  place in the navigation. On an experimental flow, until the experiment
   *  has its own copy in `flows/registry.tsx`, the real page is shown, with
   *  the experiment's own navigation around it. ExecEngine's onboarding uses
   *  it for Onboarding's chrome. */
  from?: { flowSlug: string; conceptSlug: string };
}

/** A destination in an experimental flow's own navigation: one of its pages. */
export interface ExperimentNavItem {
  conceptSlug: string;
  label: string;
}

export interface Flow {
  /** URL segment. Explicit, so titles can change without breaking routes. */
  slug: string;
  title: string;
  /** Drives the "Not yet built — Sprint N" placeholder text. */
  sprint: number;
  chrome: NavChrome;
  /** Locks the viewport toggle to web width and disables Mobile and Tablet. */
  webOnly?: boolean;
  /** The chrome header carrying the wordmark. Defaults to shown. Turned off for
   *  Onboarding, whose first screen carries the wordmark itself; a header
   *  repeating it on every later step would only take room from the question. */
  header?: boolean;
  /** The navigation item this flow sits under, when it is not one itself:
   *  the Playbook flow is reached from the Playbook, so the navigation says
   *  Playbook while she is in a tool. */
  navAs?: string;
  /** One line shown under the flow in the hub. */
  description: string;
  /** What a signed-in destination shows until its sprint designs it: a
   *  heading and one line in product voice, so the navigation can be
   *  reviewed against pages that look intentional without committing that
   *  sprint to a layout. Only for `app` flows. */
  stub?: { heading: string; body: string };
  /** For the navigation flow: the page each navigation concept is reviewed
   *  on. By decision on 2026-09-28, all three wrap one homepage concept. */
  navCanvas?: { flowSlug: string; conceptSlug: string };
  /** An experiment: a copy of the product to try ideas on, kept apart from
   *  the real pages. The hub and the playground list it on its own, tagged
   *  Experimental; it has no spec and no status. Its pages say where they
   *  start (`from`), and `nav` is its own navigation, so a page left out of
   *  `nav` is gone from the experiment. */
  experimental?: boolean;
  nav?: ExperimentNavItem[];
  /** Superseded, the whole flow: the day it was archived (ISO date). See
   *  `Concept.archivedOn`. */
  archivedOn?: string;
  concepts: Concept[];
}

/** An entry in the signed-in app navigation. `flowSlug` must match a flow. */
export interface NavItem {
  flowSlug: string;
  label: string;
}

export interface PrototypeConfig {
  flows: Flow[];
  /** Primary destinations in the `app` chrome. Deliberately shorter than the
   *  list of `app` flows — Playbook artifact flow is a sub-flow, not a tab. */
  appNav: NavItem[];
  /** Destinations in the `enterprise` chrome. */
  enterpriseNav: NavItem[];
}

export const prototypeConfig: PrototypeConfig = {
  flows: [
    {
      slug: "onboarding",
      archivedOn: "2026-12-03",
      title: "Onboarding",
      sprint: 1,
      chrome: "minimal",
      header: false,
      description:
        "The first ninety seconds: privacy promise, career direction, plan selection and one usable artifact — one continuous sequence, never a setup tool.",
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Paged wizard",
          scratched: true,
          summary:
            "Scratch work, set aside 2 Oct. One decision per screen, explicit progress, nothing below the fold. The baseline.",
        },
        {
          slug: "concept-2",
          title: "Concept 2 — Conversational intake",
          scratched: true,
          summary:
            "Scratch work, set aside 2 Oct. One thread. Every question and answer stays on screen as the record.",
        },
        {
          slug: "concept-3",
          title: "Concept 3 — Guided",
          status: "approved",
          summary:
            "Explains as it goes: what ExecEngine is, why each thing is asked, and what a plan is. Asks what decides the plan first, recommends once, then asks what makes it hers.",
        },
      ],
    },
    {
      slug: "login",
      archivedOn: "2026-12-03",
      title: "Login",
      sprint: 2,
      chrome: "minimal",
      header: false,
      description:
        "Returning to a private account. Personal email only; no employer visible anywhere.",
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Open page",
          status: "approved",
          summary:
            "A quiet white page: an emailed link or a code to sign in, Google and Apple beside it, and help when the inbox is out of reach.",
        },
      ],
    },
    {
      slug: "navigation",
      archivedOn: "2026-12-03",
      title: "Navigation patterns",
      sprint: 2,
      chrome: "app",
      description:
        "How the signed-in app is structured and moved through on web, tablet and mobile. Each concept is reviewed on the homepage.",
      navCanvas: { flowSlug: "homepage", conceptSlug: "concept-4b" },
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Concierge",
          status: "approved",
          summary:
            "The onboarding advisor on every page: one box to go anywhere, log what happened, get ready, or talk it through.",
        },
      ],
    },
    {
      slug: "first-visit-tour",
      archivedOn: "2026-12-03",
      title: "First-visit tour",
      sprint: 2,
      chrome: "app",
      description:
        "Home as it opens the first time after onboarding: three stops that show how to get around, the Ask or go pill, Go to, and chatting with the advisor. Reviewed on the homepage.",
      navCanvas: { flowSlug: "homepage", conceptSlug: "concept-4b" },
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Three stops",
          summary:
            "Opens with the tour running. Reload the page to see it again from the start.",
        },
      ],
    },
    {
      slug: "homepage",
      archivedOn: "2026-12-03",
      title: "Homepage",
      sprint: 2,
      chrome: "app",
      description:
        "The signed-in landing surface: current direction, what to do next, and the way into the Plan, Playbook and Briefing.",
      concepts: [
        {
          slug: "concept-4b",
          title: "Concept 4b — With the weekly check-in",
          // Kate, 2026-10-26: approved; Concept 4 is on the scratch branch.
          status: "approved",
          summary:
            "A map of three rings with the next step under it, Stay on track, today’s Briefing, and Your Signal Picture, with a weekly check-in in Stay on track (Kate, 2026-10-23): “How ready do you feel to lead a team?”, her own direction, once a week, on a slider with three answers. She sees her answers week by week; her organisation sees only the group’s totals, on the Admin Dashboard’s Concept 1b.",
        },
      ],
    },
    {
      slug: "profile",
      archivedOn: "2026-12-03",
      title: "Profile",
      sprint: 2,
      chrome: "app",
      description:
        "Direction, signal background and settings — all optional, none of it a completion gate.",
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Grouped",
          status: "approved",
          summary:
            "Profile and settings on one page: labelled groups of rows, each ending in its current value. Details open in a sheet on mobile and tablet, beside the list on web.",
        },
      ],
    },
    {
      slug: "plan",
      archivedOn: "2026-12-03",
      title: "Plan",
      sprint: 3,
      chrome: "app",
      description:
        "Roadmap, action steps and plan progress in one place. Factual, never a score.",
      stub: {
        heading: "Your plan",
        body: "Where your plan will live: the road ahead, what\u2019s next on it, and what you\u2019ve done so far.",
      },
      concepts: [
        {
          slug: "concept-3",
          title: "Concept 3 — Guided check-in",
          status: "approved",
          summary:
            "A guided check-in, built from onboarding’s page and answer drawer: one move at a time, with where she is with it as the answer. Answering changes her plan and comes back as a short reply. Under the move is the roadmap, a stack of stage cards, which shows when she folds the drawer; adding her own items slides up as a sheet.",
        },
      ],
    },
    {
      slug: "signals",
      archivedOn: "2026-12-03",
      title: "Signal Picture",
      sprint: 3,
      chrome: "app",
      description:
        "The home of the Signal Picture and Momentum: what she has put out there, where she started beside where she is now, and how her follow-through is going. Factual, never a score.",
      stub: {
        heading: "Your Signal Picture",
        body: "Where your Signal Picture and Momentum will live.",
      },
      concepts: [
        {
          slug: "concept-2",
          title: "Concept 2 — Momentum first",
          status: "approved",
          summary:
            "This week leads as seven day circles, then what came of the things she did, then where she started.",
        },
      ],
    },
    {
      slug: "playbook",
      archivedOn: "2026-12-03",
      title: "Playbook",
      sprint: 4,
      chrome: "app",
      description:
        "The four pilot workflows: Positioning Builder, Pitch Builder, Situation Brief, Thought Leadership Builder.",
      stub: {
        heading: "Playbook",
        body: "Where you\u2019ll make your next draft: a pitch, a brief, a post or your positioning.",
      },
      concepts: [
        {
          slug: "concept-2",
          title: "Concept 2 — Starter row",
          status: "approved",
          summary:
            "The tools as one row of four icons, then Next on your plan as one row; the library as four folders, one per tool, each opening to its list. Which tool do I need? is the advisor’s first prompt on the Playbook. Tools open as a document workspace.",
        },
      ],
    },
    {
      slug: "playbook-flow",
      archivedOn: "2026-12-03",
      title: "Playbook artifact flow",
      sprint: 4,
      chrome: "app",
      navAs: "playbook",
      description:
        "Producing an artifact end to end: gather context, generate an editable draft, revise, export, and enter the Loop.",
      concepts: [
        {
          slug: "concept-3",
          title: "Concept 3 — Interview",
          status: "approved",
          summary: "One question a screen with the draft pinned above as a card; side by side on desktop.",
        },
      ],
    },
    {
      slug: "daily-briefing",
      archivedOn: "2026-12-03",
      title: "Daily Briefing",
      sprint: 4,
      chrome: "app",
      description:
        "A standalone daily read: three curated items, why each matters, and an optional route into Thought Leadership Builder.",
      stub: {
        heading: "Briefing",
        body: "Where your daily read will live: three things worth your time, and why each one matters.",
      },
      concepts: [
        {
          slug: "concept-2",
          title: "Concept 2 — News app",
          status: "approved",
          summary:
            "A front page like a news app: the lead story with a big picture, two rows with small ones, each saying why it is here. A story opens the whole article in ExecEngine, with ExecEngine’s notes on highlighted passages all the way through, and a bar at the foot: Back, Relevant, Not for me, Save, Write a post.",
        },
      ],
    },
    {
      slug: "enterprise",
      archivedOn: "2026-12-06",
      // Renamed from Enterprise Dashboard (Kate, 2026-10-26); the route stays.
      title: "Admin Dashboard",
      sprint: 5,
      chrome: "enterprise",
      webOnly: true,
      description:
        "What the client's program admin sees: their cohort, at cohort level only, never individual identity. Web only.",
      concepts: [
        {
          slug: "concept-1b",
          title: "Concept 1b — With readiness",
          // Kate, 2026-10-26.
          status: "approved",
          summary:
            "The cohort’s story in four measures, with readiness: an opening in the order it happened, a Ready for what’s next card (participants’ weekly “How ready do you feel to …?”, then and now, once 10 or more have answered twice), Putting it into practice as the hero, then Staying with it, Showing up in the world and Getting started, ending on who is still to join, with the code. Chosen to go forward (Kate, 2026-10-26); Concepts 1 and 2 are on the scratch branch.",
        },
        {
          slug: "concept-3",
          title: "Concept 3 — The weekly letter (wildcard)",
          // Kate, 2026-10-21: to go with the dashboard concept chosen, in V2.
          savedFor: "V2",
          summary:
            "Saved for V2, to go alongside Concept 1b. No dashboard: each Monday an issue in the advisor's voice, leading with follow-through, and past issues stack into an archive. Setting up the cohort is Issue 0.",
        },
      ],
    },
    {
      slug: "sponsor-profile",
      archivedOn: "2026-12-06",
      // Renamed from Sponsor profile (Kate, 2026-10-26); the route stays.
      title: "Admin profile",
      sprint: 5,
      chrome: "enterprise",
      webOnly: true,
      description:
        "The admin's own account, opened from the initials in the dashboard's header. No brief: plain and practical (Kate, 2026-10-22).",
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Sections",
          // Kate, 2026-10-26.
          status: "approved",
          summary:
            "A list of sections on the left, as the participant Profile on web: Your details, Your cohort and What you can see, with Sign out closing the list; it goes to the Admin login. The chosen section shows on the right. One Edit changes the name and job title; the cohort's details are shown, not edited.",
        },
      ],
    },
    {
      slug: "sponsor-login",
      archivedOn: "2026-12-06",
      // Renamed from Sponsor login (Kate, 2026-10-26); the route stays.
      title: "Admin login",
      sprint: 5,
      chrome: "minimal",
      header: false,
      webOnly: true,
      description:
        "How an admin gets back into the dashboard. Desktop only. The same three ways in as participants: an emailed code, Google or Apple (Kate, 2026-10-23).",
      concepts: [
        {
          slug: "concept-1",
          title: "Concept 1 — Work email",
          // Kate, 2026-10-26.
          status: "approved",
          summary:
            "The participant Login's split page, for the enterprise side: the work email ExecEngine set up, a code by email, Google or Apple. No sign-up: the ExecEngine contact sends the invitation. The privacy line says admins see totals, never a participant.",
        },
      ],
    },
    {
      // ExecEngine as approved to go forward on 3 Dec: the Main Hub, Eric 12/2, the product on
      // the desktop.
      // It began as the Playbook's web layout and has its own flow since 3 Dec.
      slug: "execengine",
      title: "Main Hub",
      sprint: 6,
      archivedOn: "2026-12-06",
      chrome: "app",
      description:
        "The product: a rail of five tabs, Insights & Opportunities, Presence & Signal Data, Growth Advisor, Content Library and Profile. Designed for the web so far; the phone and tablet versions are to come.",
      concepts: [
        {
          slug: "eric-12-2",
          title: "Eric 12/2",
          status: "approved",
          summary:
            "Eric's direction of 2 Dec, with Kate's edits of 3 Dec: a box at the top of Insights that tells her a short story by name, in six states the dock's numbers pick (her first visit, explaining ExecEngine; a deadline coming up; a win to add; her weekly check-in; an everyday day; caught up), each with the one thing to do today and what it gets her, a note on how the feed works, Your deadlines as a strip, then six cards in a grid two across, opportunities on the left and reads on the right, each with a picture, its name, its source as a link to it, what it gets her and why it fits in one sentence, what she needs to act, and one button (Draft my proposal, or Talk it through for a read), with Save in the picture's corner that sends a read to the Content Library and anything with a deadline to Your deadlines, a Pitch Builder that writes once she has chosen, and Add your own in the Content Library. Presence shows her north star and what she told onboarding, kept as she edits it, and her six signals as numbers she updates herself, with ExecEngine's read on what to do next and a reminder when a pitch lands elsewhere.",
        },
        {
          // Her onboarding (Kate, 3 Dec): Erik Lite's, copied here so his experiment stays as it
          // was. It takes Onboarding's chrome, with no header, from the page it began as.
          slug: "onboarding",
          title: "Onboarding",
          from: { flowSlug: "onboarding", conceptSlug: "concept-3" },
          summary:
            "Erik Lite's onboarding, now the Main Hub's: Welcome, Account, then her north star in three screens, where she is and where she wants to go, with Refine It. Get started goes into the Main Hub.",
        },
        {
          // A spot for it so it isn't forgotten (Kate, 3 Dec). Not designed yet.
          slug: "weekly-check-in",
          title: "Weekly check-in",
          summary:
            "Not designed yet. Once a week her four Presence answers come back: has anything changed, and how did the week go? Proposed by Erik on 3 Dec; Eric agreed.",
        },
      ],
    },
    {
      // ExecEngine MVP (Kate, 4 Dec): the Main Hub and Erik Lite joined into one product, on the
      // desktop, tablet and phone. Both stay as they were; this is built from copies of each.
      slug: "execengine-mvp",
      title: "ExecEngine MVP",
      sprint: 6,
      chrome: "app",
      description:
        "The Main Hub and Erik Lite as one product, chosen section by section: Erik's onboarding, Home, deadlines, Workshop and phone screens, with the Main Hub's rail, Insights cards, Presence and reading pane on the desktop. Built from the design system's components, shown in the showroom.",
      concepts: [
        {
          // Erik Lite's onboarding, copied so his stays as it is. Onboarding's chrome, no header.
          slug: "onboarding",
          title: "Onboarding",
          from: { flowSlug: "onboarding", conceptSlug: "concept-3" },
          summary:
            "Erik Lite's onboarding: Welcome, Account, then her north star as a conversation, with Refine It. Looks Good saves her Positioning Statement, her role today and her answers, which Presence shows on both sizes, and goes to Home.",
        },
        {
          slug: "home",
          title: "ExecEngine MVP",
          summary:
            "Home and the five sections on one page. The desktop has the Main Hub's rail with Home first; the tablet and phone have Erik's menu. Her initials at the top right open Profile at every size. Home is Erik's at every size. Presence puts her Positioning Statement on top, with a dotted road from today to where she's headed, over the Signal Picture and Who you are. Insights is Erik's feed on the phone and the Main Hub's cards on the desktop, with his filters and times. The Workshop is Erik's. The Content Library has his Drafts, Awaiting Feedback and Logged as tabs, with a reading pane on the desktop. What she saves is kept in one place for both.",
        },
        {
          // Login, brought back for the MVP: takes Login's chrome, the minimal frame with no header.
          slug: "login",
          title: "Login",
          from: { flowSlug: "login", conceptSlug: "concept-1" },
          summary:
            "How a member with an account gets back in: a login code emailed to her personal address, or Google or Apple, with help when the inbox is out of reach. Erik Lite's Login, one centred screen on web. A sign-in goes to Home; New to ExecEngine? starts onboarding.",
        },
      ],
    },
    {
      // The Admin Dashboard, admin profile, admin login and weekly letter, copied to bring in line
      // with the ExecEngine MVP. The originals are archived and stay as they were.
      slug: "admin-mvp",
      title: "Admin Dashboard MVP",
      sprint: 6,
      chrome: "enterprise",
      webOnly: true,
      description:
        "What the client's program admin sees, brought in line with the ExecEngine MVP: the dashboard, the weekly letter, the admin's profile and the login. Copies of the Admin Dashboard's pages, still as they were. Web only.",
      concepts: [
        {
          slug: "dashboard",
          title: "Admin Dashboard",
          summary:
            "A copy of the Admin Dashboard, Concept 1b — With readiness: the cohort's story in four measures, at cohort level only, never a person.",
        },
        {
          slug: "weekly-letter",
          title: "The weekly letter",
          savedFor: "V2",
          summary:
            "A copy of the Admin Dashboard's Concept 3: each Monday an issue in the advisor's voice in place of a dashboard. Saved for V2, as the original was.",
        },
        {
          slug: "profile",
          title: "Admin profile",
          summary:
            "A copy of the Admin profile, Concept 1 — Sections: Your details, Your cohort and What you can see, with Sign out.",
        },
        {
          // Takes the Admin login's chrome: no header, the minimal frame.
          slug: "login",
          title: "Admin login",
          from: { flowSlug: "sponsor-login", conceptSlug: "concept-1" },
          summary:
            "A copy of the Admin login, Concept 1 — Work email: an emailed code, Google or Apple.",
        },
      ],
    },
    {
      // Kate, 2026-12-02: a whole copy of the product to cut down by hand.
      slug: "lite",
      archivedOn: "2026-12-03",
      title: "ExecEngine Lite",
      sprint: 0,
      chrome: "app",
      experimental: true,
      description:
        "Experimental. Every page of the product as it is today, to cut down to a much smaller version without touching the real pages.",
      nav: [
        { conceptSlug: "home", label: "Home" },
        { conceptSlug: "plan", label: "Plan" },
        { conceptSlug: "signals", label: "Signals" },
        // Kate, 2026-12-02: the Playbook's tools and library live on Lite's Home.
        { conceptSlug: "briefing", label: "Briefing" },
        { conceptSlug: "profile", label: "Profile" },
      ],
      concepts: [
        { slug: "onboarding", title: "Onboarding", from: { flowSlug: "onboarding", conceptSlug: "concept-3" } },
        { slug: "login", title: "Login", from: { flowSlug: "login", conceptSlug: "concept-1" } },
        { slug: "home", title: "Home", from: { flowSlug: "homepage", conceptSlug: "concept-4b" } },
        { slug: "tour", title: "First-visit tour", from: { flowSlug: "first-visit-tour", conceptSlug: "concept-1" } },
        { slug: "plan", title: "Plan", from: { flowSlug: "plan", conceptSlug: "concept-3" } },
        { slug: "signals", title: "Signal Picture", from: { flowSlug: "signals", conceptSlug: "concept-2" } },
        { slug: "playbook", title: "Playbook", from: { flowSlug: "playbook", conceptSlug: "concept-2" } },
        { slug: "playbook-flow", title: "Playbook artifact flow", from: { flowSlug: "playbook-flow", conceptSlug: "concept-3" } },
        { slug: "briefing", title: "Daily Briefing", from: { flowSlug: "daily-briefing", conceptSlug: "concept-2" } },
        { slug: "profile", title: "Profile", from: { flowSlug: "profile", conceptSlug: "concept-1" } },
      ],
    },
    {
      // Erik, 2026-12-02: his own copy of ExecEngine Lite to try ideas on (flows/erik-lite).
      slug: "erik-lite",
      title: "Erik Lite",
      sprint: 0,
      chrome: "app",
      experimental: true,
      description:
        "Experimental. Erik's copy of ExecEngine Lite, to try ideas on without touching Lite or the real pages.",
      nav: [
        { conceptSlug: "home", label: "Home" },
        { conceptSlug: "plan", label: "Plan" },
        { conceptSlug: "signals", label: "Signals" },
        // Kate, 2026-12-02: the Playbook's tools and library live on Lite's Home.
        { conceptSlug: "briefing", label: "Briefing" },
        { conceptSlug: "profile", label: "Profile" },
      ],
      concepts: [
        { slug: "onboarding", title: "Onboarding", from: { flowSlug: "onboarding", conceptSlug: "concept-3" } },
        { slug: "login", title: "Login", archivedOn: "2026-12-03", from: { flowSlug: "login", conceptSlug: "concept-1" } },
        { slug: "home", title: "Home", archivedOn: "2026-12-03", from: { flowSlug: "homepage", conceptSlug: "concept-4b" } },
        { slug: "tour", title: "First-visit tour", archivedOn: "2026-12-03", from: { flowSlug: "first-visit-tour", conceptSlug: "concept-1" } },
        { slug: "plan", title: "Plan", archivedOn: "2026-12-03", from: { flowSlug: "plan", conceptSlug: "concept-3" } },
        { slug: "signals", title: "Signal Picture", archivedOn: "2026-12-03", from: { flowSlug: "signals", conceptSlug: "concept-2" } },
        { slug: "playbook", title: "Playbook", archivedOn: "2026-12-03", from: { flowSlug: "playbook", conceptSlug: "concept-2" } },
        { slug: "playbook-flow", title: "Playbook artifact flow", archivedOn: "2026-12-03", from: { flowSlug: "playbook-flow", conceptSlug: "concept-3" } },
        { slug: "briefing", title: "Daily Briefing", archivedOn: "2026-12-03", from: { flowSlug: "daily-briefing", conceptSlug: "concept-2" } },
        { slug: "profile", title: "Profile", archivedOn: "2026-12-03", from: { flowSlug: "profile", conceptSlug: "concept-1" } },
      ],
    },
  ],

  appNav: [
    { flowSlug: "homepage", label: "Home" },
    { flowSlug: "plan", label: "Plan" },
    { flowSlug: "signals", label: "Signals" },
    { flowSlug: "playbook", label: "Playbook" },
    { flowSlug: "daily-briefing", label: "Briefing" },
    { flowSlug: "profile", label: "Profile" },
  ],

  // Empty: each enterprise concept draws its own navigation, because they
  // differ (Concept 1 has Overview and Cohort; the report and the letter have
  // none), and a shared link could only ever point at the first concept.
  enterpriseNav: [],
};

export default prototypeConfig;
