import { createElement, type ComponentProps, type ElementType, type ReactElement } from "react";
import type { Status } from "@/lib/manifest";

/**
 * Every component ships a sibling `*.states.ts` file declaring its variants and
 * every state it supports. `components/registry.ts` collects those files and the
 * catalogue reads only from the registry, so the catalogue cannot drift out of
 * sync with the components themselves.
 *
 * Component status is tracked HERE, not in prototype.config.ts, because one
 * component may appear across several flows at different stages. Only the
 * project lead changes a status.
 */

export const COMPONENT_GROUPS = [
  "primitives",
  "form controls",
  "navigation",
  "layout",
  "cards",
  "feedback",
] as const;

export type ComponentGroup = (typeof COMPONENT_GROUPS)[number];

/**
 * The catalogue lists the core library first: parts any screen may use. A
 * component only one feature uses names that feature here and is listed under
 * it instead, so "use this anywhere" and "this belongs to Plan" never mix.
 * When a second feature starts using it, drop its `feature` line.
 */
export const FEATURE_AREAS = [
  "Home",
  "Onboarding",
  "Login",
  "Profile",
  "Plan",
  "Playbook",
  "Briefing",
  "Admin",
  "Prototype only",
] as const;

export type FeatureArea = (typeof FEATURE_AREAS)[number];

/**
 * The states every component is checked for. `components/states-coverage.ts`
 * says how a variant counts as showing one, and the build fails when a
 * component neither shows a state nor says why it does not apply.
 */
export const COMPONENT_STATES = [
  "default",
  "hover",
  "focus",
  "active",
  "disabled",
  "loading",
  "error",
  "empty",
  "filled",
  "long text",
] as const;

export type ComponentState = (typeof COMPONENT_STATES)[number];

export interface ComponentVariant<P> {
  /** The state or variant this shows, e.g. "Primary — disabled". */
  label: string;
  /** Optional note about when to use it, or how the state is reached. */
  description?: string;
  /** States this variant shows, where the label does not already say so. */
  states?: ComponentState[];
  /** Show this variant on another surface than the component's own, e.g. a
   *  version made for dark backgrounds. */
  surface?: "default" | "inverse";
  props: P;
}

export interface ComponentStatesSpec<C extends ElementType> {
  name: string;
  group: ComponentGroup;
  /** Set when one feature alone uses this component. See `FEATURE_AREAS`. */
  feature?: FeatureArea;
  /** Only the project lead changes a status, once the component has passed review. */
  status: Status;
  /** Flow slugs this component is used in. Empty means it is used only in the shell. */
  flows: string[];
  description: string;
  /** The real component, imported from its own file. Never a copy. */
  component: C;
  variants: ComponentVariant<ComponentProps<C>>[];
  /** Render the variants on the inverse surface instead of the default one. */
  surface?: "default" | "inverse";
  /** States that do not apply to this component, each with the reason — e.g.
   *  `{ loading: "Static text; there is nothing to wait for." }`. */
  notApplicable?: Partial<Record<ComponentState, string>>;
}

export interface RegisteredVariant {
  label: string;
  description?: string;
  states: ComponentState[];
  surface?: "default" | "inverse";
  element: ReactElement;
}

export interface RegisteredComponent {
  name: string;
  group: ComponentGroup;
  feature?: FeatureArea;
  status: Status;
  flows: string[];
  description: string;
  surface: "default" | "inverse";
  notApplicable: Partial<Record<ComponentState, string>>;
  variants: RegisteredVariant[];
}

/**
 * Type-erases a states file for the registry while keeping the props of each
 * variant checked against the real component's props at the point of writing.
 */
export function defineComponentStates<C extends ElementType>(
  spec: ComponentStatesSpec<C>
): RegisteredComponent {
  return {
    name: spec.name,
    group: spec.group,
    feature: spec.feature,
    status: spec.status,
    flows: spec.flows,
    description: spec.description,
    surface: spec.surface ?? "default",
    notApplicable: spec.notApplicable ?? {},
    variants: spec.variants.map((variant) => ({
      label: variant.label,
      description: variant.description,
      states: variant.states ?? [],
      surface: variant.surface,
      element: createElement(spec.component, variant.props),
    })),
  };
}
