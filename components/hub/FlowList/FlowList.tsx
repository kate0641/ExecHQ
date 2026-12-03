import { ArchivedBadge, StatusBadge, Badge } from "@/components/primitives/Badge";
import { TextLink } from "@/components/primitives/TextLink";
import { archivedOn, conceptHref, conceptStatus, experimentalFlows, flowsBySprint, savedForLater } from "@/lib/manifest";
import type { Concept, Flow } from "@/lib/manifest";
import type { Spec } from "@/lib/specs";

export interface FlowListProps {
  /** Compact drops the descriptions and the spec slots — used in the panel. */
  compact?: boolean;
  /** Interaction specs keyed by flow slug. Only the full hub passes these. */
  specs?: Record<string, Spec>;
  /** Heading level for each flow title, so heading order stays correct. */
  headingLevel?: 2 | 3 | 4 | 5;
  /** Only what is current, or only what is archived (`archivedOn`). Every
   *  concept when left out, as in the dock's panel. A flow with nothing left
   *  to show is left out. */
  show?: "current" | "archived";
}

/**
 * Every flow in the manifest, grouped by sprint, with its concepts listed and
 * linked underneath. Generated entirely from `prototype.config.ts` — adding a
 * flow or a concept there is enough to make it appear here.
 *
 * Concepts kept for a later version (`savedFor`) leave their flow's list and
 * sit in a section of their own after the sprints, "V2",
 * each with the flow it belongs to.
 *
 * Archived concepts (`archivedOn`, on the concept or its flow) keep their
 * status badge and gain an Archived one beside it.
 *
 * Experiments (`experimental`) come last, in a section of their own, each
 * page tagged Experimental in place of a status.
 */
export function FlowList({ compact = false, specs, headingLevel = 3, show }: FlowListProps) {
  const FlowHeading = `h${headingLevel}` as const;
  const SprintHeading = `h${(headingLevel - 1) as 2 | 3 | 4}` as const;
  const keep = (flow: Flow, concept: Concept) => !show || (show === "archived") === Boolean(archivedOn(flow, concept));
  const shown = (flow: Flow) => ({ ...flow, concepts: flow.concepts.filter((concept) => keep(flow, concept)) });
  const groups = flowsBySprint()
    .map(({ sprint, flows: list }) => ({
      sprint,
      flows: list.map(shown).filter((flow) => flow.concepts.some((concept) => !concept.savedFor)),
    }))
    .filter(({ flows: list }) => list.length > 0);
  const later = savedForLater()
    .map(({ version, items }) => ({ version, items: items.filter(({ flow, concept }) => keep(flow, concept)) }))
    .filter(({ items }) => items.length > 0);
  const experiments = experimentalFlows().map(shown).filter((flow) => flow.concepts.length > 0);

  return (
    <div className={`flow-list${compact ? " flow-list--compact" : ""}`}>
      {groups.map(({ sprint, flows: sprintFlows }) => (
        <section className="flow-list__sprint" key={sprint}>
          <SprintHeading className="flow-list__sprint-title t-eyebrow">
            Sprint {sprint}
          </SprintHeading>

          <ul className="flow-list__flows">
            {sprintFlows.map((flow) => {
              const spec = specs?.[flow.slug];
              return (
                <li className="flow-list__flow" key={flow.slug}>
                  <div className="flow-list__flow-header">
                    <FlowHeading className="flow-list__flow-title">
                      {flow.title}
                    </FlowHeading>
                    {flow.webOnly ? <Badge>Web only</Badge> : null}
                  </div>

                  {compact ? null : (
                    <p className="flow-list__flow-description">{flow.description}</p>
                  )}

                  <ul className="flow-list__concepts">
                    {flow.concepts.filter((concept) => !concept.savedFor).map((concept) => (
                      <li className="flow-list__concept" key={concept.slug}>
                        <TextLink
                          href={conceptHref(flow.slug, concept.slug)}
                          tone="quiet"
                          className="flow-list__concept-link"
                        >
                          {concept.title}
                        </TextLink>
                        {concept.summary && !compact ? (
                          <span className="flow-list__concept-summary">
                            {concept.summary}
                          </span>
                        ) : null}
                        {concept.scratched ? (
                          <Badge srPrefix="Status:">Scratched</Badge>
                        ) : (
                          <StatusBadge status={conceptStatus(concept)} />
                        )}
                        <ArchivedBadge on={archivedOn(flow, concept)} />
                      </li>
                    ))}
                  </ul>

                  {compact ? null : (
                    <p className="flow-list__spec">
                      <TextLink href={`/specs/${flow.slug}`} tone="standalone">
                        Interaction spec
                        <span className="u-visually-hidden"> for {flow.title}</span>
                      </TextLink>
                      {spec?.content && !/Not yet written\.\s*$/.test(spec.content) ? null : (
                        <span className="flow-list__spec-empty"> · not yet written</span>
                      )}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {later.map(({ version, items }) => (
        <section className="flow-list__sprint" key={version}>
          <SprintHeading className="flow-list__sprint-title t-eyebrow">{version}</SprintHeading>
          <ul className="flow-list__flows">
            {items.map(({ flow, concept }) => (
              <li className="flow-list__flow" key={`${flow.slug}/${concept.slug}`}>
                <div className="flow-list__flow-header">
                  <FlowHeading className="flow-list__flow-title">{flow.title}</FlowHeading>
                  {flow.webOnly ? <Badge>Web only</Badge> : null}
                </div>
                <ul className="flow-list__concepts">
                  <li className="flow-list__concept">
                    <TextLink href={conceptHref(flow.slug, concept.slug)} tone="quiet" className="flow-list__concept-link">
                      {concept.title}
                    </TextLink>
                    {concept.summary && !compact ? <span className="flow-list__concept-summary">{concept.summary}</span> : null}
                    <Badge srPrefix="Status:">Saved for {version}</Badge>
                  </li>
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {experiments.length > 0 ? (
        <section className="flow-list__sprint">
          <SprintHeading className="flow-list__sprint-title t-eyebrow">Experimental</SprintHeading>
          <ul className="flow-list__flows">
            {experiments.map((flow) => (
              <li className="flow-list__flow" key={flow.slug}>
                <div className="flow-list__flow-header">
                  <FlowHeading className="flow-list__flow-title">{flow.title}</FlowHeading>
                  <Badge>Experimental</Badge>
                </div>
                {compact ? null : (
                  <p className="flow-list__flow-description">{flow.description}</p>
                )}
                <ul className="flow-list__concepts">
                  {flow.concepts.map((concept) => (
                    <li className="flow-list__concept" key={concept.slug}>
                      <TextLink href={conceptHref(flow.slug, concept.slug)} tone="quiet" className="flow-list__concept-link">
                        {concept.title}
                      </TextLink>
                      <ArchivedBadge on={archivedOn(flow, concept)} />
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export default FlowList;
