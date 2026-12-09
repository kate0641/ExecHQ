import type { ReactElement } from "react";
import { OnboardingConcept1 } from "./onboarding/concept-1";
import { OnboardingConcept2 } from "./onboarding/concept-2";
import { OnboardingConcept3 } from "./onboarding/concept-3";
import { HomepageConcept4b } from "./homepage/concept-4b";
import { PlanConcept3 } from "./plan/concept-3";
import { SignalsConcept2 } from "./signals/concept-2";
import { ProfileConcept1 } from "./profile/concept-1";
import { LoginConcept1 } from "./login/concept-1";
import { BriefingConcept2 } from "./daily-briefing/concept-2";
import { PlaybookConcept2 } from "./playbook/concept-2";
import { EricPage } from "./execengine/eric-12-2";
import { ExecOnboarding } from "./execengine/onboarding";
import { WeeklyCheckIn } from "./execengine/weekly-check-in";
import { ExecEngineMvp } from "./execengine-mvp";
import { MvpOnboarding } from "./execengine-mvp/onboarding";
import { MvpLogin } from "./execengine-mvp/login";
import { ToolFlowConcept3 } from "./playbook-flow/concept-3";
import { ToolFlowGate } from "./playbook-flow/ToolFlowGate";
import { EnterpriseConcept1b } from "./enterprise/concept-1b";
import { EnterpriseConcept3 } from "./enterprise/concept-3";
import { SponsorProfileConcept1 } from "./sponsor-profile/concept-1";
import { SponsorLoginConcept1 } from "./sponsor-login/concept-1";
import { AdminDashboard } from "./admin-mvp/dashboard";
import { AdminWeeklyLetter } from "./admin-mvp/weekly-letter";
import { AdminProfile } from "./admin-mvp/profile";
import { AdminLogin } from "./admin-mvp/login";
// ExecEngine Lite: its own copy of each page, to cut down without touching
// the real ones.
import { LiteOnboarding } from "./lite/onboarding";
import { LiteLogin } from "./lite/login";
import { LiteHome } from "./lite/home";
import { LitePlan } from "./lite/plan";
import { LiteSignals } from "./lite/signals";
import { LitePlaybook } from "./lite/playbook";
import { LiteToolFlow, LiteToolFlowGate } from "./lite/playbook-flow";
import { LiteBriefing } from "./lite/briefing";
import { LiteProfile } from "./lite/profile";
// Erik Lite: Erik's own copy of Lite's pages.
import { LiteOnboarding as ErikOnboarding } from "./erik-lite/onboarding";
import { LiteLogin as ErikLogin } from "./erik-lite/login";
import { LiteHome as ErikHome } from "./erik-lite/home";
import { LitePlan as ErikPlan } from "./erik-lite/plan";
import { LiteSignals as ErikSignals } from "./erik-lite/signals";
import { LitePlaybook as ErikPlaybook } from "./erik-lite/playbook";
import { LiteToolFlow as ErikToolFlow, LiteToolFlowGate as ErikToolFlowGate } from "./erik-lite/playbook-flow";
import { LiteBriefing as ErikBriefing } from "./erik-lite/briefing";
import { LiteProfile as ErikProfile } from "./erik-lite/profile";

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
  "onboarding/concept-1": <OnboardingConcept1 />,
  "onboarding/concept-2": <OnboardingConcept2 />,
  "onboarding/concept-3": <OnboardingConcept3 />,
  "homepage/concept-4b": <HomepageConcept4b />,
  "plan/concept-3": <PlanConcept3 />,
  "signals/concept-2": <SignalsConcept2 />,
  "profile/concept-1": <ProfileConcept1 />,
  "login/concept-1": <LoginConcept1 />,
  "daily-briefing/concept-2": <BriefingConcept2 />,
  "playbook/concept-2": <PlaybookConcept2 />,
  "execengine/eric-12-2": <EricPage />,
  "execengine/onboarding": <ExecOnboarding />,
  "execengine/weekly-check-in": <WeeklyCheckIn />,
  "execengine-mvp/onboarding": <MvpOnboarding />,
  "execengine-mvp/home": <ExecEngineMvp />,
  "execengine-mvp/login": <MvpLogin />,
  "playbook-flow/concept-3": <ToolFlowGate concept="concept-3"><ToolFlowConcept3 /></ToolFlowGate>,
  "enterprise/concept-1b": <EnterpriseConcept1b />,
  "enterprise/concept-3": <EnterpriseConcept3 />,
  "sponsor-profile/concept-1": <SponsorProfileConcept1 />,
  "sponsor-login/concept-1": <SponsorLoginConcept1 />,
  "admin-mvp/dashboard": <AdminDashboard />,
  "admin-mvp/weekly-letter": <AdminWeeklyLetter />,
  "admin-mvp/profile": <AdminProfile />,
  "admin-mvp/login": <AdminLogin />,
};

/** ExecEngine Lite's own pages, apart from the built concepts so the
 *  playground lists Lite as one tile, not ten. The tour is Lite's Home with
 *  the first-visit tour running in its navigation. */
const LITE_PAGES: Record<string, ReactElement> = {
  "lite/onboarding": <LiteOnboarding />,
  "lite/login": <LiteLogin />,
  "lite/home": <LiteHome />,
  "lite/tour": <LiteHome />,
  "lite/plan": <LitePlan />,
  "lite/signals": <LiteSignals />,
  "lite/playbook": <LitePlaybook />,
  "lite/playbook-flow": <LiteToolFlowGate concept="concept-3"><LiteToolFlow /></LiteToolFlowGate>,
  "lite/briefing": <LiteBriefing />,
  "lite/profile": <LiteProfile />,
  "erik-lite/onboarding": <ErikOnboarding />,
  "erik-lite/login": <ErikLogin />,
  "erik-lite/home": <ErikHome />,
  "erik-lite/tour": <ErikHome />,
  "erik-lite/plan": <ErikPlan />,
  "erik-lite/signals": <ErikSignals />,
  "erik-lite/playbook": <ErikPlaybook />,
  "erik-lite/playbook-flow": <ErikToolFlowGate concept="concept-3"><ErikToolFlow /></ErikToolFlowGate>,
  "erik-lite/briefing": <ErikBriefing />,
  "erik-lite/profile": <ErikProfile />,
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
  return BUILT_CONCEPTS[key] ?? LITE_PAGES[key];
}
