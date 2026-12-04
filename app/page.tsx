import Link from "next/link";
import { ArchiveDrawer } from "@/components/hub/ArchiveDrawer";
import { FlowList } from "@/components/hub/FlowList";
import { HubChrome } from "@/components/layout/HubChrome";
import { ArchivedBadge, Badge, StatusBadge } from "@/components/primitives/Badge";
import { TextLink } from "@/components/primitives/TextLink";
import { registry } from "@/components/registry";
import { SHOWROOM_ROOMS } from "@/lib/hub-pages";
import { archivedOn, conceptHref, conceptStatus, flows, getFlow } from "@/lib/manifest";
import { getBuiltConceptKeys } from "@/flows/registry";
import { getSpec, type Spec } from "@/lib/specs";
import { BUILDER_BRIEFS, getBuilderBrief } from "@/lib/builder-briefs";
import { HANDOFF_NOTES } from "@/lib/handoff-notes";
import { PLAN_BRIEFS, getPlanBrief } from "@/lib/plan-briefs";
import { readTokens } from "@/lib/tokens";

export const metadata = {
  title: "File hub",
};

/**
 * The file hub — the prototype's home base.
 *
 * What is current comes first: ExecEngine (Eric 12/2) and Erik Lite's
 * onboarding, approved to go forward on 3 Dec, then the flows still current
 * with their specs. Then the way in to the showroom's rooms where the
 * showroom is built (where it is not, that section is left out rather than
 * linking to pages that 404). Everything archived (`archivedOn`) sits behind
 * one button at the foot, in a drawer, and every link in it still opens.
 */
/** A list of briefs or notes: title, its Archived badge if it has one, a line, and its link. */
function DocList({
  entries,
  href,
  linkLabel,
  heading: Heading,
}: {
  entries: readonly { slug: string; title: string; description: string; archivedOn?: string }[];
  href: (slug: string) => string;
  linkLabel: (slug: string) => string;
  heading: "h3" | "h4";
}) {
  return (
    <div className="flow-list">
      <ul className="flow-list__flows">
        {entries.map((entry) => (
          <li className="flow-list__flow" key={entry.slug}>
            <div className="flow-list__flow-header">
              <Heading className="flow-list__flow-title">{entry.title}</Heading>
              <ArchivedBadge on={entry.archivedOn} />
            </div>
            <p className="flow-list__flow-description">{entry.description}</p>
            <p className="flow-list__spec">
              <TextLink href={href(entry.slug)} tone="standalone">
                {linkLabel(entry.slug)}
                <span className="u-visually-hidden"> for {entry.title}</span>
              </TextLink>
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}

const current = <T extends { archivedOn?: string }>(list: readonly T[]) => list.filter((entry) => !entry.archivedOn);
const archived = <T extends { archivedOn?: string }>(list: readonly T[]) => list.filter((entry) => entry.archivedOn);

const planBrief = (entry: (typeof PLAN_BRIEFS)[number]) => ({
  ...entry,
  description: entry.template ? `${entry.template}. ${entry.description}` : entry.description,
});
const builderBrief = (entry: (typeof BUILDER_BRIEFS)[number]) => ({
  ...entry,
  description: entry.makes ? `${entry.makes}. ${entry.description}` : entry.description,
});
const planLabel = (slug: string) =>
  `${PLAN_BRIEFS.find((e) => e.slug === slug)?.template ? "Plan brief" : "Read the rules"}${getPlanBrief(slug)?.content ? "" : " (not yet written)"}`;
const builderLabel = (slug: string) =>
  `${BUILDER_BRIEFS.find((e) => e.slug === slug)?.makes ? "Builder brief" : "Read the rules"}${getBuilderBrief(slug)?.content ? "" : " (not yet written)"}`;

/** The pages to review now, one row each in one table (option C, Kate 3 Dec): the page's name as its
 *  link, one line on what it is, its status and its interaction spec. Grouped as the ExecEngine MVP,
 *  ExecEngine December 2026, then the Admin Dashboard. Each row names a concept in the manifest; its status and link
 *  come from there. `spec` is the flow whose spec it has, if any. */
const CURRENT_PAGES: readonly {
  title: string;
  rows: readonly { flow: string; concept: string; name: string; line: string; spec?: string }[];
}[] = [
  {
    title: "ExecEngine MVP",
    rows: [
      { flow: "execengine-mvp", concept: "home", name: "ExecEngine MVP", line: "The Main Hub on the desktop and Erik Lite on the tablet and phone, as one product." },
      { flow: "execengine-mvp", concept: "onboarding", name: "Onboarding", line: "Erik\u2019s onboarding: Welcome, Account, then her north star. Ends on Home." },
    ],
  },
  {
    title: "ExecEngine December 2026",
    rows: [
      { flow: "execengine", concept: "eric-12-2", name: "Main Hub", line: "The product: Insights, Presence, Growth Advisor, Content Library and Profile.", spec: "execengine" },
      { flow: "execengine", concept: "onboarding", name: "Onboarding", line: "Welcome, Account, then her north star. Ends in the Main Hub." },
      { flow: "execengine", concept: "weekly-check-in", name: "Weekly check\u2011in", line: "Not designed yet: her four Presence answers, once a week." },
    ],
  },
  {
    title: "Admin Dashboard",
    rows: [
      { flow: "enterprise", concept: "concept-1b", name: "Admin Dashboard", line: "What the program admin sees: the cohort, never a person.", spec: "enterprise" },
      { flow: "enterprise", concept: "concept-3", name: "The weekly letter", line: "The dashboard as a Monday letter instead." },
      { flow: "sponsor-profile", concept: "concept-1", name: "Admin profile", line: "The admin\u2019s own account, from the dashboard\u2019s header.", spec: "sponsor-profile" },
      { flow: "sponsor-login", concept: "concept-1", name: "Admin login", line: "How an admin gets back in: emailed code, Google or Apple.", spec: "sponsor-login" },
    ],
  },
];

/** The table of pages to review. A row whose concept has left the manifest is left out. */
function PageTable({ specs }: { specs: Record<string, Spec> }) {
  return (
    <table className="hub-pages">
      <thead>
        <tr>
          <th scope="col">Page</th>
          <th scope="col">What it is</th>
          <th scope="col">Status</th>
          <th scope="col">Spec</th>
        </tr>
      </thead>
      {CURRENT_PAGES.map((group) => (
        <tbody key={group.title}>
          <tr>
            <th scope="colgroup" colSpan={4} className="hub-pages__group">
              {group.title}
            </th>
          </tr>
          {group.rows.map((row) => {
            const concept = getFlow(row.flow)?.concepts.find((c) => c.slug === row.concept);
            if (!concept) return null;
            const spec = row.spec ? specs[row.spec] : undefined;
            const written = Boolean(spec?.content && !/Not yet written\.\s*$/.test(spec.content));
            return (
              <tr key={`${row.flow}/${row.concept}`}>
                <th scope="row">
                  <Link href={conceptHref(row.flow, row.concept)} className="hub-pages__link">
                    {row.name}
                  </Link>
                </th>
                <td className="hub-pages__line">{row.line}</td>
                <td>
                  {concept.savedFor ? (
                    <Badge srPrefix="Status:">Saved for {concept.savedFor}</Badge>
                  ) : (
                    <StatusBadge status={conceptStatus(concept)} />
                  )}
                </td>
                <td className="hub-pages__spec">
                  {!row.spec ? (
                    <>
                      <span aria-hidden="true">{"\u2014"}</span>
                      <span className="u-visually-hidden">No spec</span>
                    </>
                  ) : written ? (
                    <TextLink href={`/specs/${row.spec}`} tone="standalone">
                      Interaction spec
                      <span className="u-visually-hidden"> for {row.name}</span>
                    </TextLink>
                  ) : (
                    "Not yet written"
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}

export default function HubPage() {
  const specs: Record<string, Spec> = Object.fromEntries(
    flows.map((flow) => [flow.slug, getSpec(flow.slug)])
  );

  const counts: Record<string, string> = {
    "design-system": `${readTokens().length} tokens`,
    components: `${registry.length} components`,
    playground: `${getBuiltConceptKeys().length} built flows`,
  };

  const oldPages = flows.reduce(
    (total, flow) => total + flow.concepts.filter((concept) => archivedOn(flow, concept)).length,
    0
  );
  const oldPlans = archived(PLAN_BRIEFS);
  const oldBuilders = archived(BUILDER_BRIEFS);
  const oldNotes = archived(HANDOFF_NOTES);
  const currentBuilders = current(BUILDER_BRIEFS);
  const currentPlans = current(PLAN_BRIEFS);
  const currentNotes = current(HANDOFF_NOTES);
  const archiveCount = oldPages + oldPlans.length + oldBuilders.length + oldNotes.length;

  return (
    <HubChrome
      page="hub"
      intro={
        <p>
          The ExecEngine MVP, then ExecEngine as approved to go forward on 3 Dec, with its briefs,
          then the showroom.
          Everything from before is in the archive at the foot of the page.
          Everything is declared in <code>prototype.config.ts</code>, and nothing here talks to a
          network.
        </p>
      }
    >
      <section className="hub__section" id="flows" aria-labelledby="flows-title">
        <h2 className="hub__section-title" id="flows-title">
          Flows and pages
        </h2>
        <p className="hub__section-intro t-measure">
          Click a page&rsquo;s name to open it. The ExecEngine MVP, then ExecEngine as approved to
          go forward on 3 Dec, then the Admin Dashboard.
        </p>
        <PageTable specs={specs} />
      </section>

      {currentPlans.length + currentBuilders.length + currentNotes.length > 0 ? (
        <section className="hub__section" id="briefs" aria-labelledby="briefs-title">
          <h2 className="hub__section-title" id="briefs-title">
            Briefs and handoff
          </h2>
          <p className="hub__section-intro t-measure">
            The agent&rsquo;s background and the notes for the developers. Reference, like the
            interaction specs, not product screens.
          </p>
          {currentPlans.length ? <DocList entries={currentPlans.map(planBrief)} href={(slug) => `/plans/${slug}`} linkLabel={planLabel} heading="h3" /> : null}
          {currentBuilders.length ? <DocList entries={currentBuilders.map(builderBrief)} href={(slug) => `/builders/${slug}`} linkLabel={builderLabel} heading="h3" /> : null}
          {currentNotes.length ? <DocList entries={currentNotes} href={(slug) => `/handoff/${slug}`} linkLabel={() => "Handoff note"} heading="h3" /> : null}
        </section>
      ) : null}

      {SHOWROOM_ROOMS.length > 0 ? (
        <section className="hub__section" aria-labelledby="tools-title">
          <h2 className="hub__section-title" id="tools-title">
            Showroom
          </h2>
          <ul className="hub-tools">
            {SHOWROOM_ROOMS.map((tool) => (
              <li key={tool.key}>
                <Link href={tool.href} className="hub-tools__card">
                  <span className="hub-tools__card-title">{tool.title}</span>
                  <span className="hub-tools__card-description">{tool.description}</span>
                  <span className="hub-tools__card-count t-eyebrow">
                    {counts[tool.key]}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="hub__section hub-archive" id="archive" aria-labelledby="archive-title">
        <h2 className="hub__section-title" id="archive-title">
          Archive
        </h2>
        <ArchiveDrawer
          count={archiveCount}
          lead={
            <p>
              Superseded on 3 Dec by ExecEngine (Eric 12/2) and Erik Lite&rsquo;s onboarding. Each
              keeps the status it had, so an approved page still says so, and every link still
              opens. <code>main</code> as it was is kept on the <code>pre-rework</code> branch.
            </p>
          }
        >
          <section className="hub-archive__section" aria-labelledby="archive-flows">
            <h3 className="hub-archive__heading" id="archive-flows">
              Flows and pages
            </h3>
            <FlowList specs={specs} headingLevel={5} show="archived" />
          </section>
          <section className="hub-archive__section" aria-labelledby="archive-plans">
            <h3 className="hub-archive__heading" id="archive-plans">
              Plan briefs
            </h3>
            <DocList entries={oldPlans.map(planBrief)} href={(slug) => `/plans/${slug}`} linkLabel={planLabel} heading="h4" />
          </section>
          <section className="hub-archive__section" aria-labelledby="archive-builders">
            <h3 className="hub-archive__heading" id="archive-builders">
              Builder briefs
            </h3>
            <DocList entries={oldBuilders.map(builderBrief)} href={(slug) => `/builders/${slug}`} linkLabel={builderLabel} heading="h4" />
          </section>
          <section className="hub-archive__section" aria-labelledby="archive-handoff">
            <h3 className="hub-archive__heading" id="archive-handoff">
              Dev handoff notes
            </h3>
            <DocList entries={oldNotes} href={(slug) => `/handoff/${slug}`} linkLabel={() => "Handoff note"} heading="h4" />
          </section>
        </ArchiveDrawer>
      </section>
    </HubChrome>
  );
}
