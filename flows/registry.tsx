import type { ReactElement } from "react";
import { LoginConcept1 } from "./login/concept-1";
import { ExecEngineMvp } from "./execengine-mvp";
import { MvpOnboarding } from "./execengine-mvp/onboarding";
import { MvpLogin } from "./execengine-mvp/login";
import { AdminDashboard } from "./admin-mvp/dashboard";
import { AdminWeeklyLetter } from "./admin-mvp/weekly-letter";
import { AdminProfile } from "./admin-mvp/profile";
import { AdminLogin } from "./admin-mvp/login";

/**
 * Concept pages that have been built.
 *
 * The manifest declares every concept; this says which of them have a design
 * behind them yet. Anything not listed here renders the "Not yet built" state,
 * so adding a concept to the manifest never means touching a route, and
 * building one never means touching the manifest.
 *
 * These are elements rather than component types on purpose. A page that looked
 * up a component type and then rendered it would be creating a component during
 * its own render, which defeats React's identity tracking and remounts the
 * whole concept on every parent render — taking the user's place in the flow
 * with it. Elements are inert descriptors, so building them once at module
 * scope is free and stable.
 */
const BUILT_CONCEPTS: Record<string, ReactElement> = {
  "execengine-mvp/onboarding": <MvpOnboarding />,
  "execengine-mvp/home": <ExecEngineMvp />,
  "login/concept-1": <LoginConcept1 />,
  "execengine-mvp/login": <MvpLogin />,
  "admin-mvp/dashboard": <AdminDashboard />,
  "admin-mvp/weekly-letter": <AdminWeeklyLetter />,
  "admin-mvp/profile": <AdminProfile />,
  "admin-mvp/login": <AdminLogin />,
};

/** Every built concept, as manifest slugs, in the order they are listed above. */
export function getBuiltConceptKeys(): { flow: string; concept: string }[] {
  return Object.keys(BUILT_CONCEPTS).map((key) => {
    const [flow, concept] = key.split("/");
    return { flow, concept };
  });
}

export function getBuiltConcept(
  flowSlug: string,
  conceptSlug: string
): ReactElement | undefined {
  const key = `${flowSlug}/${conceptSlug}`;
  return BUILT_CONCEPTS[key];
}
