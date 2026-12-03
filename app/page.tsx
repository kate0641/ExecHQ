import Link from "next/link";
import { FlowList } from "@/components/hub/FlowList";
import { WebLink } from "@/components/hub/WebLink";
import { HubChrome } from "@/components/layout/HubChrome";
import { ArchivedBadge, Badge } from "@/components/primitives/Badge";
import { TextLink } from "@/components/primitives/TextLink";
import { registry } from "@/components/registry";
import { SHOWROOM_ROOMS } from "@/lib/hub-pages";
import { conceptHref, experimentalFlows, flowHref, flows } from "@/lib/manifest";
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
 * The index of flows and pages, plus the way in to the showroom's rooms where
 * the showroom is built. Where it is not, the Showroom section is left out
 * rather than linking to pages that 404.
 */
export default function HubPage() {
  const specs: Record<string, Spec> = Object.fromEntries(
    flows.map((flow) => [flow.slug, getSpec(flow.slug)])
  );

  const conceptCount = flows.reduce((total, flow) => total + flow.concepts.length, 0);
  const counts: Record<string, string> = {
    "design-system": `${readTokens().length} tokens`,
    components: `${registry.length} components`,
    playground: `${getBuiltConceptKeys().length} built flows`,
  };

  return (
    <HubChrome
      page="hub"
      intro={
        <p>
          Everything in this prototype is declared in <code>prototype.config.ts</code>.{" "}
          {flows.length} flows and {conceptCount} concept pages, then the{" "}
          <TextLink href="#plan-briefs">plan briefs</TextLink>, the{" "}
          <TextLink href="#builder-briefs">builder briefs</TextLink> and the{" "}
          <TextLink href="#handoff">dev handoff notes</TextLink>. Nothing here talks to a network.
        </p>
      }
    >
      {/* Experiments first: a whole copy of the product to try ideas on, one tile each, opening
          on its first page; then Eric 12/2, the starting point for Eric's direction, which opens
          the Playbook on the desktop layout. */}
      <section className="hub__section" aria-labelledby="experiments-title">
        <h2 className="hub__section-title" id="experiments-title">
          Experiments
        </h2>
        <ul className="hub-tools">
          {experimentalFlows().map((flow) => (
            <li key={flow.slug}>
              <Link href={flowHref(flow) ?? "/"} className="hub-tools__card">
                <span className="t-eyebrow">Experimental</span>
                <span className="hub-tools__card-title">{flow.title}</span>
                <span className="hub-tools__card-description">{flow.description}</span>
                <span className="hub-tools__card-count">
                  <Badge srPrefix="Status:">Experimental</Badge>
                  <ArchivedBadge on={flow.archivedOn} />
                </span>
              </Link>
            </li>
          ))}
          <li>
            <WebLink href={conceptHref("playbook", "concept-2")} className="hub-tools__card">
              <span className="t-eyebrow">Starting point</span>
              <span className="hub-tools__card-title">Eric 12/2</span>
              <span className="hub-tools__card-description">
                The Playbook on the desktop layout, where the work on Eric’s direction starts.
              </span>
              <span className="hub-tools__card-count">
                <Badge srPrefix="Opens on:">Desktop</Badge>
              </span>
            </WebLink>
          </li>
        </ul>
      </section>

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

      <section className="hub__section" id="flows" aria-labelledby="flows-title">
        <h2 className="hub__section-title" id="flows-title">
          Flows and pages
        </h2>
        <p className="hub__section-intro t-measure">
          Every flow from the manifest, with its concepts linked underneath and
          a link to its interaction spec, which opens on its own page. Adding a concept is one
          entry in <code>prototype.config.ts</code>.
        </p>
        <FlowList specs={specs} headingLevel={4} />
      </section>

      <section className="hub__section" id="plan-briefs" aria-labelledby="plan-briefs-title">
        <h2 className="hub__section-title" id="plan-briefs-title">
          Plan briefs
        </h2>
        <p className="hub__section-intro t-measure">
          The agent&rsquo;s background for each V1 plan: who it is for, its stages, the action
          steps it can recommend and when, and the signals each stage leans on. Reference, like
          the interaction specs, not product screens. One markdown file each in{" "}
          <code>plans/</code>.
        </p>
        <div className="flow-list">
          <ul className="flow-list__flows">
            {PLAN_BRIEFS.map((entry) => (
              <li className="flow-list__flow" key={entry.slug}>
                <div className="flow-list__flow-header">
                  <h3 className="flow-list__flow-title">{entry.title}</h3>
                  <ArchivedBadge on={entry.archivedOn} />
                </div>
                <p className="flow-list__flow-description">
                  {entry.template ? `${entry.template}. ${entry.description}` : entry.description}
                </p>
                <p className="flow-list__spec">
                  <TextLink href={`/plans/${entry.slug}`} tone="standalone">
                    {entry.template ? "Plan brief" : "Read the rules"}
                    <span className="u-visually-hidden"> for {entry.title}</span>
                  </TextLink>
                  {getPlanBrief(entry.slug)?.content ? null : (
                    <span className="flow-list__spec-empty"> · not yet written</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hub__section" id="builder-briefs" aria-labelledby="builder-briefs-title">
        <h2 className="hub__section-title" id="builder-briefs-title">
          Builder briefs
        </h2>
        <p className="hub__section-intro t-measure">
          The agent&rsquo;s background for each Playbook builder: what it makes, what it asks, the
          draft section by section, and how it is used and followed up. All four have the same
          sections, because they share one workflow. Reference, like the plan briefs, not product
          screens. One markdown file each in <code>builders/</code>.
        </p>
        <div className="flow-list">
          <ul className="flow-list__flows">
            {BUILDER_BRIEFS.map((entry) => (
              <li className="flow-list__flow" key={entry.slug}>
                <div className="flow-list__flow-header">
                  <h3 className="flow-list__flow-title">{entry.title}</h3>
                  <ArchivedBadge on={entry.archivedOn} />
                </div>
                <p className="flow-list__flow-description">
                  {entry.makes ? `${entry.makes}. ${entry.description}` : entry.description}
                </p>
                <p className="flow-list__spec">
                  <TextLink href={`/builders/${entry.slug}`} tone="standalone">
                    {entry.makes ? "Builder brief" : "Read the rules"}
                    <span className="u-visually-hidden"> for {entry.title}</span>
                  </TextLink>
                  {getBuilderBrief(entry.slug)?.content ? null : (
                    <span className="flow-list__spec-empty"> · not yet written</span>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="hub__section" id="handoff" aria-labelledby="handoff-title">
        <h2 className="hub__section-title" id="handoff-title">
          Dev handoff
        </h2>
        <p className="hub__section-intro t-measure">
          Notes for the developers: how a design decision becomes a build rule, and what each
          screen does. Reference, like the briefs, not product screens. One markdown file each in{" "}
          <code>handoff/</code>.
        </p>
        <div className="flow-list">
          <ul className="flow-list__flows">
            {HANDOFF_NOTES.map((entry) => (
              <li className="flow-list__flow" key={entry.slug}>
                <div className="flow-list__flow-header">
                  <h3 className="flow-list__flow-title">{entry.title}</h3>
                  <ArchivedBadge on={entry.archivedOn} />
                </div>
                <p className="flow-list__flow-description">{entry.description}</p>
                <p className="flow-list__spec">
                  <TextLink href={`/handoff/${entry.slug}`} tone="standalone">
                    Handoff note
                    <span className="u-visually-hidden"> for {entry.title}</span>
                  </TextLink>
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </HubChrome>
  );
}
