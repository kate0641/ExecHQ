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
  /** Named groups of flows, in place of the sprints: the hub's current list
   *  (ExecEngine December 2026, then the Admin Dashboard). Every concept of
   *  each flow is listed in place, a saved one with its Saved for badge, and
   *  there is no separate V2 or Experimental section. */
  groups?: readonly { title: string; flows: readonly HubCard[] }[];
}

/** A flow as one card in a named group. One flow can make several cards, each with some of its
 *  concepts (the Main Hub, Onboarding and the Weekly check-in are all `execengine`): `card` keeps
 *  them apart, and `noSpec` leaves the spec link to the first. */
export type HubCard = Flow & { card?: string; noSpec?: boolean };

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
export function FlowList({ compact = false, specs, headingLevel = 3, show, groups: named }: FlowListProps) {
  const FlowHeading = `h${headingLevel}` as const;
  const SprintHeading = `h${(headingLevel - 1) as 2 | 3 | 4}` as const;
  const keep = (flow: Flow, concept: Concept) => !show || (show === "archived") === Boolean(archivedOn(flow, concept));
  const shown = (flow: HubCard): HubCard => ({ ...flow, concepts: flow.concepts.filter((concept) => keep(flow, concept)) });
  const groups = named
    ? named.map(({ title, flows: list }) => ({ key: title, title, flows: list.map(shown).filter((flow) => flow.concepts.length > 0) }))
    : flowsBySprint()
        .map(({ sprint, flows: list }) => ({
          key: String(sprint),
          title: `Sprint ${sprint}`,
          flows: list.map(shown).filter((flow) => flow.concepts.some((concept) => !concept.savedFor)),
        }))
        .filter(({ flows: list }) => list.length > 0);
  const later = named
    ? []
    : savedForLater()
        .map(({ version, items }) => ({ version, items: items.filter(({ flow, concept }) => keep(flow, concept)) }))
        .filter(({ items }) => items.length > 0);
  const experiments = named ? [] : experimentalFlows().map(shown).filter((flow) => flow.concepts.length > 0);

  return (
    <div className={`flow-list${compact ? " flow-list--compact" : ""}`}>
      {groups.map(({ key, title, flows: sprintFlows }) => (
        <section className="flow-list__sprint" key={key}>
          <SprintHeading className="flow-list__sprint-title t-eyebrow">
            {title}
          </SprintHeading>

          <ul className="flow-list__flows">
            {sprintFlows.map((flow) => {
              const spec = specs?.[flow.slug];
              return (
                <li className="flow-list__flow" key={flow.card ?? flow.slug}>
                  <div className="flow-list__flow-header">
                    <FlowHeading className="flow-list__flow-title">
                      {flow.title}
                    </FlowHeading>
                    {flow.webOnly ? <Badge>Web only</Badge> : null}
                    {flow.experimental ? <Badge>Experimental</Badge> : null}
                  </div>

                  {compact ? null : (
                    <p className="flow-list__flow-description">{flow.description}</p>
                  )}

                  <ul className="flow-list__concepts">
                    {flow.concepts.filter((concept) => named || !concept.savedFor).map((concept) => (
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
                        ) : concept.savedFor ? (
                          <Badge srPrefix="Status:">Saved for {concept.savedFor}</Badge>
                        ) : flow.experimental ? null : (
                          <StatusBadge status={conceptStatus(concept)} />
                        )}
                        <ArchivedBadge on={archivedOn(flow, concept)} />
                      </li>
                    ))}
                  </ul>

                  {compact || flow.experimental || flow.noSpec ? null : (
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
