"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Badge, StatusBadge } from "@/components/primitives/Badge";
import { Input } from "@/components/form/Input";
import {
  componentId,
  getComponent,
  registry,
  registryByFeature,
  registryByGroup,
} from "@/components/registry";
import { missingStates } from "@/components/states-coverage";
import { STATUS_LABELS, STATUS_ORDER, flows, type Status } from "@/lib/manifest";

type StatusFilter = Status | "all";
type FlowFilter = string | "all";

/**
 * The component catalogue.
 *
 * Renders the real components imported through `components/registry.ts`, never
 * copies, and takes every variant from each component's own `*.states.ts` file
 * — so the catalogue cannot drift out of sync with the components themselves.
 *
 * Component status is filtered here and set in the states files. "Approved only"
 * shows the set handed off to engineering.
 */
export function ComponentCatalogue() {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [flowFilter, setFlowFilter] = useState<FlowFilter>("all");
  const [selectedId, setSelectedId] = useState<string>(() =>
    registry.length > 0 ? componentId(registry[0]) : ""
  );
  const statusFilterId = useId();
  const flowFilterId = useId();

  // The chosen component is kept in the address's hash (#actioncard), so a link can open the
  // catalogue on one component, and a copied address shows what was being looked at.
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1)).toLowerCase();
      if (!id || !getComponent(id)) return;
      setSelectedId(id);
      window.requestAnimationFrame(() =>
        document.querySelector(".catalogue__item.is-selected")?.scrollIntoView({ block: "nearest" })
      );
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);

  const choose = (id: string) => {
    setSelectedId(id);
    window.history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return registry.filter((component) => {
      const matchesQuery =
        needle === "" ||
        component.name.toLowerCase().includes(needle) ||
        component.group.toLowerCase().includes(needle) ||
        (component.feature?.toLowerCase().includes(needle) ?? false) ||
        component.description.toLowerCase().includes(needle);
      const matchesStatus =
        statusFilter === "all" || component.status === statusFilter;
      const matchesFlow =
        flowFilter === "all" || component.flows.includes(flowFilter);
      return matchesQuery && matchesStatus && matchesFlow;
    });
  }, [query, statusFilter, flowFilter]);

  const sections = [
    {
      title: "Core library",
      note: "Use these on any screen.",
      groups: registryByGroup(filtered).map(({ group, components }) => ({
        title: group,
        components,
      })),
    },
    {
      title: "Feature pieces",
      note: "Built for one feature. Reach for the core library first.",
      groups: registryByFeature(filtered).map(({ feature, components }) => ({
        title: feature,
        components,
      })),
    },
  ].filter((section) => section.groups.length > 0);
  // The menu's order, so the first component shown is the first one listed.
  const ordered = sections.flatMap((section) =>
    section.groups.flatMap((group) => group.components)
  );
  const selected =
    ordered.find((component) => componentId(component) === selectedId) ?? ordered[0];

  return (
    <div className="catalogue">
      <div className="catalogue__menu">
        <div className="catalogue__filters">
          <Input
            label="Search components"
            labelHidden
            type="search"
            placeholder="Search components"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          <div className="catalogue__filter">
            <label className="catalogue__filter-label" htmlFor={statusFilterId}>
              Status
            </label>
            <select
              className="catalogue__select"
              id={statusFilterId}
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value as StatusFilter)}
            >
              <option value="all">All statuses</option>
              {STATUS_ORDER.map((status) => (
                <option value={status} key={status}>
                  {status === "approved"
                    ? "Approved only"
                    : `${STATUS_LABELS[status]} only`}
                </option>
              ))}
            </select>
          </div>

          <div className="catalogue__filter">
            <label className="catalogue__filter-label" htmlFor={flowFilterId}>
              Flow
            </label>
            <select
              className="catalogue__select"
              id={flowFilterId}
              value={flowFilter}
              onChange={(event) => setFlowFilter(event.target.value)}
            >
              <option value="all">All flows</option>
              {flows.map((flow) => (
                <option value={flow.slug} key={flow.slug}>
                  {flow.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <nav className="catalogue__nav" aria-label="Components">
          {sections.length === 0 ? (
            <p className="catalogue__empty">
              No components match that search and those filters.
            </p>
          ) : (
            sections.map((section) => (
              <section className="catalogue__section" key={section.title}>
                <h2 className="catalogue__section-title">{section.title}</h2>
                <p className="catalogue__section-note">{section.note}</p>
                {section.groups.map(({ title, components }) => (
                  <div className="catalogue__group" key={title}>
                    <h3 className="catalogue__group-title t-eyebrow">{title}</h3>
                    <ul className="catalogue__list">
                      {components.map((component) => {
                        const id = componentId(component);
                        const isSelected = selected && componentId(selected) === id;
                        return (
                          <li key={id}>
                            <button
                              type="button"
                              className={`catalogue__item${isSelected ? " is-selected" : ""}`}
                              onClick={() => choose(id)}
                              aria-current={isSelected ? "true" : undefined}
                            >
                              <span className="catalogue__item-name">{component.name}</span>
                              <StatusBadge status={component.status} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </section>
            ))
          )}
        </nav>
      </div>

      <div className="catalogue__detail">
        {selected ? (
          <>
            <header className="catalogue__detail-header">
              <div className="catalogue__detail-heading">
                <h2 className="catalogue__detail-title">{selected.name}</h2>
                <div className="u-row">
                  <Badge>{selected.feature ?? selected.group}</Badge>
                  <StatusBadge status={selected.status} />
                </div>
              </div>
              <p className="catalogue__detail-description">{selected.description}</p>
              <p className="catalogue__detail-flows">
                {selected.flows.length === 0
                  ? "Used by the prototype shell. Not yet assigned to a flow."
                  : `Used in: ${selected.flows.join(", ")}`}
              </p>
              <CoverageNote component={selected} />
            </header>

            <ul className="catalogue__variants">
              {selected.variants.map((variant) => (
                <li className="catalogue__variant" key={variant.label}>
                  <div className="catalogue__variant-meta">
                    <p className="catalogue__variant-label">{variant.label}</p>
                    {variant.description ? (
                      <p className="catalogue__variant-description">
                        {variant.description}
                      </p>
                    ) : null}
                  </div>
                  <div
                    className={`catalogue__stage catalogue__stage--${variant.surface ?? selected.surface}`}
                  >
                    {variant.element}
                  </div>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="catalogue__empty">
            Nothing selected. Clear the search or the filters to see components.
          </p>
        )}
      </div>
    </div>
  );
}

/** What the selected component does not show yet, and what it rules out. */
function CoverageNote({ component }: { component: (typeof registry)[number] }) {
  const missing = missingStates(component);

  // States that share a reason read as one line: "No hover, focus or active
  // state: …", rather than the same sentence three times.
  const byReason = new Map<string, string[]>();
  for (const [state, reason] of Object.entries(component.notApplicable)) {
    byReason.set(reason, [...(byReason.get(reason) ?? []), state]);
  }
  const ruledOut = [...byReason].map(([reason, states]) => ({
    reason,
    states:
      states.length === 1
        ? states[0]
        : `${states.slice(0, -1).join(", ")} or ${states[states.length - 1]}`,
  }));

  return (
    <div className="catalogue__coverage">
      <p>
        {missing.length === 0
          ? "Shows every state that applies."
          : `Not shown yet: ${missing.join(", ")}.`}
      </p>
      {ruledOut.length > 0 ? (
        <ul className="catalogue__coverage-list">
          {ruledOut.map(({ reason, states }) => (
            <li key={reason}>
              No {states} state: {reason}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default ComponentCatalogue;
