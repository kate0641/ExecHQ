"use client";

import { Suspense, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ChipGroup } from "@/components/form/ChipGroup";
import { CodeField } from "@/components/form/CodeField";
import { Input } from "@/components/form/Input";
import { Sheet } from "@/components/layout/Sheet";
import { AccountPicker } from "@/components/login/AccountPicker";
import { MailNotification } from "@/components/login/MailNotification";
import { ProviderButtons } from "@/components/login/ProviderButtons";
import { SignInEmail } from "@/components/login/SignInEmail";
import { DetailPanel } from "@/components/profile/DetailPanel";
import { AnswerDrawer } from "@/components/onboarding/AnswerDrawer";
import { ExportLinks } from "@/components/onboarding/ExportLinks";
import { GeneratingState } from "@/components/onboarding/GeneratingState";
import { GoodExample } from "@/components/onboarding/GoodExample";
import { StoryDraft } from "@/components/onboarding/StoryDraft";
import { StoryText } from "@/components/onboarding/StoryText";
import { ToggleGroup } from "@/components/form/ToggleGroup";
import { GuidePage, type SkyGlow } from "@/components/onboarding/GuidePage";
import { NextSteps } from "@/components/onboarding/NextSteps";
import { Notice } from "@/components/onboarding/Notice";
import { WelcomeSplit } from "@/components/onboarding/WelcomeSplit";
import { PlanPath } from "@/components/onboarding/PlanPath";
import { ACTIONS, HORIZONS } from "@/mock/plan-stub";
import { roadmapFor } from "@/mock/plan";
import { PlanOption } from "@/components/onboarding/PlanOption";
import { ProductIntro } from "@/components/onboarding/ProductIntro";
import { ReflectionReply } from "@/components/onboarding/ReflectionReply";
import { Button } from "@/components/primitives/Button";
import { Icon } from "@/components/primitives/Icon";
import {
  useOnboardingFlow,
  type AccountRoute,
  type OnboardingFlow,
  type OnboardingStep,
  type PositioningInputs,
} from "@/flows/lite/onboarding/shared";
import { loopActions, useLoop } from "@/lib/loop-store";
import { liteHref, toLite } from "@/flows/lite/href";
import { NorthStar } from "./NorthStar";
import { saveNorthStar, WELCOME_PARAM } from "@/flows/lite/plan/welcome";
import { roadmapAfterEdit } from "@/lib/plan-edit";
import { saveRoadmap, useRoadmapChoices } from "@/lib/plan-store";
import { useStatusBarTone } from "@/lib/device-tone";
import { useStepNav } from "@/lib/step-nav";
import { useViewport } from "@/lib/viewport-context";
import {
  DIRECTION_MORE_C3,
  DIRECTION_NARROWER_C3,
  DIRECTION_PROMPTS_C1,
  baseDirection,
  isNarrowedDirection,
  DONE_C1,
  DRAFT_C1,
  EDIT_FLOW_COPY,
  bioFor,
  goalFor,
  type BioLength,
  DRAFT_EXPORTS,
  GUIDE_C3,
  POSITIONING_C1,
  PLAN_TEMPLATES,
  SIGNUP_PROVIDER_ACCOUNTS,
  checkEmail,
  answerOptions,
  decidesPlanC3,
  encodeAnswer,
  parseAnswer,
  recommendationReasonC3,
  todayReadbackC3,
  firstDraftFor,
  isSharpened,
  isValidInviteCode,
  planById,
  recommendC3,
  refinementFor,
  towardFor,
  questionsForPlan,
  goalForPlan,
  setsGoal,
  type PlanTemplate,
  type TailoredQuestion,
} from "@/mock/onboarding";
import {
  EMAIL_DELAY_MS,
  LOGIN_COPY,
  LOGIN_PROVISIONAL,
  RESEND_SECONDS,
  SIGN_IN_CODE,
  isAcceptedCode,
  WRONG_CODE_TRIES,
  type Provider,
} from "@/mock/login";

/**
 * Concept 3 — the guided onboarding.
 *
 * Rebuilt on 2026-09-24 from the living canvas. It keeps Concepts 1 and 2's
 * steps and logic, and explains as it goes: what ExecEngine is and how it is
 * built, why each thing is asked, what a plan is and how each part helps. It
 * is paged, like Concept 1, and differs from it on purpose:
 *
 *  - It asks the one question that decides the plan (where the direction has
 *    one), recommends once, and then asks the questions that make the plan
 *    the user's own. The recommendation is never reversed by a later answer,
 *    by decision on 2026-09-30.
 *  - It carries a file of what it has learned on every page, so "it
 *    remembers" is shown rather than claimed.
 *  - It reads like an advisor's briefing: progress in words, a margin note on
 *    every page saying why it is there, and reflections set as pull quotes.
 *  - It stops to make the user reflect, with questions that are not needed
 *    for the plan but are worth sitting with.
 *
 * LinkedIn is not asked for here: it lives on the Signals page (Kate,
 * 2026-11-12, reversing "signals come early" of 2026-09-24). The privacy
 * promise is said on the page that says what ExecEngine is, before anything
 * personal is asked (2026-10-02).
 *
 * Pages are this concept's own; each maps to the shared step it belongs to,
 * so a step-bar jump fills in everything before it the same way it does in
 * the other two concepts.
 */
type PageId =
  | "welcome"
  | "about"
  | "account"
  | "verify"
  | "north"
  | "pick"
  | "today"
  | "direction"
  | "decide"
  | "rec"
  | "reflect-time"
  | "t-0"
  | "reflect-ceo"
  | "t-1"
  | "reflect-conversation"
  | "t-2"
  | "plan-week"
  | "reflect-story"
  | "draft"
  | "sharpen"
  | "versions";

interface Page {
  id: PageId;
  /** The step bar's name for it. */
  label: string;
  /** The shared step it belongs to, for jumps and for the flow's own state. */
  step: OnboardingStep;
  /** Left out of the step bar: reached from another page, not jumped to. */
  offBar?: boolean;
  /** Reached only from another page, never by moving on. */
  aside?: boolean;
  /** After onboarding: the plan's first step, begun from the plan page if she likes.
   *  No progress line, since it is the product rather than setup. */
  branch?: boolean;
}

const PAGES: Page[] = [
  { id: "welcome", label: "Welcome", step: "account" },
  { id: "about", label: "What ExecEngine is", step: "account" },
  { id: "account", label: "Account", step: "account" },
  // The emailed code, for a typed address only: Google and Apple have
  // confirmed theirs, so Account moves past it (2026-10-08).
  { id: "verify", label: "Check your email", step: "account", offBar: true, aside: true },
  // Lite: her north star first, as a conversation (Kate, 2 Dec): where she is and where she's going.
  { id: "north", label: "Your north star", step: "direction" },
  // The five plans, straight after Account (Kate, 2026-11-13). She picks one
  // and its own questions follow; or she can't decide, and goes the long way
  // below to ExecEngine's pick.
  { id: "pick", label: "Pick a plan", step: "refinement" },
  // I can't decide: where she is now, before where she wants to go (Kate,
  // 2026-11-12), then the question that decides it and ExecEngine's pick.
  { id: "today", label: "Where you are", step: "direction" },
  { id: "direction", label: "Direction", step: "direction" },
  // The question that decides the plan comes first, so the recommendation is
  // made once. Only some directions have one; the page is passed otherwise.
  { id: "decide", label: "Deciding question", step: "refinement", offBar: true },
  { id: "rec", label: "Choose your plan", step: "refinement" },
  { id: "reflect-time", label: "Reflection", step: "refinement" },
  // The questions that make the plan the user's own, each after a reflection.
  // A direction can come with fewer than three; the missing questions, and
  // the reflections that would have come before them, are passed.
  { id: "t-0", label: "Questions", step: "refinement" },
  { id: "reflect-ceo", label: "Reflection 2", step: "refinement", offBar: true },
  { id: "t-1", label: "Question 2", step: "refinement", offBar: true },
  { id: "reflect-conversation", label: "Reflection 3", step: "refinement", offBar: true },
  { id: "t-2", label: "Question 3", step: "refinement", offBar: true },
  // Her plan, tuned to what she said, and the end of onboarding: what she is
  // working on now, its first step with Start your first step, and a link home.
  { id: "plan-week", label: "Your plan", step: "plan" },
  // The plan's first step, optional and begun from the plan page: the story's
  // reflection, then a first draft written from what the user has said. After
  // it the user chooses: add detail now, build longer versions, or save it and
  // go home (2026-10-02, 2026-11-12). The detail questions and the longer
  // versions are reached only from the draft.
  { id: "reflect-story", label: "Your story", step: "artifact", branch: true },
  { id: "draft", label: "First draft", step: "artifact", branch: true },
  { id: "sharpen", label: "Add detail", step: "artifact", offBar: true, aside: true },
  { id: "versions", label: "Longer versions", step: "artifact", offBar: true, aside: true },
];
/** An answer drawer's state: open, folded to a peek, or answered (gone). */
type DrawerMode = "open" | "peek" | "done";
interface DrawerControl {
  mode: DrawerMode;
  setMode: (mode: DrawerMode) => void;
}

/** What every page is handed about where it sits. */
/** Steps with no drawer, flooded navy so the flow alternates quiet screens with ExecEngine moments
 * A step with a navy drawer stays light. */
const NAVY_PAGES = new Set<string>(["about", "pick", "rec", "plan-week", "draft"]);

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId" | "part" | "file" | "sky" | "glow" | "progress">;

/** The sky's glow moves round the panel from one question to the next, so the yellow heart isn't in the same
 *  corner every time. Named per page, so the questions she sees in a row never share
 *  a corner; at dusk and night the left corners move right, clear of the white words. */
const GLOW_FOR: Partial<Record<PageId, SkyGlow>> = {
  account: "top-right",
  verify: "bottom-right",
  today: "top-left",
  direction: "bottom-right",
  decide: "top-right",
  "reflect-time": "top-left",
  "t-0": "bottom-right",
  "reflect-ceo": "bottom-left",
  "t-1": "top-right",
  "reflect-conversation": "top-left",
  "t-2": "bottom-right",
  "reflect-story": "bottom-left",
  sharpen: "top-right",
  versions: "top-left",
};

/** The progress line (Kate, 2026-11-12): how far through the pages she moves on through, Welcome
 *  excluded, so the plan page is full. The story and its draft come after it and have none. A page reached from another (the emailed code, the other plans, the
 *  draft's detail and lengths) shows the fill of the page it came from. Pages a path passes (a
 *  direction with no deciding question, fewer questions) make the line move on further, so it is
 *  an estimate and never a count. */
const PROGRESS_PAGES = PAGES.filter((page) => !page.aside && !page.branch && page.id !== "welcome").map((page) => page.id);
/** I can't decide's pages: passed by anyone who picks a plan herself. */
const UNSURE_PAGES: PageId[] = ["today", "direction", "decide", "rec"];
/** How she reaches her plan: picking it herself, or I can't decide (Kate, 2026-11-13). */
type Route = "pick" | "unsure";
const ASIDE_FROM: Partial<Record<PageId, PageId>> = {
  verify: "account",
  sharpen: "draft",
  versions: "draft",
};
function progressAt(id: PageId, route: Route): number | undefined {
  const pages = route === "pick" ? PROGRESS_PAGES.filter((page) => !UNSURE_PAGES.includes(page)) : PROGRESS_PAGES;
  const at = pages.indexOf(ASIDE_FROM[id] ?? id);
  return at < 0 ? undefined : (at + 1) / pages.length;
}

const STEP_NAV = PAGES.filter((page) => !page.offBar).map((page) => ({ id: page.id, label: page.label }));
/** Changing her direction from the Plan: the direction, the recommendation, the questions and the plan. */
const EDIT_PAGES: PageId[] = ["direction", "rec", "reflect-time", "t-0", "plan-week"];
const EDIT_STEP_NAV = STEP_NAV.filter((entry) => EDIT_PAGES.includes(entry.id as PageId));
const pageIndex = (id: PageId) => PAGES.findIndex((page) => page.id === id);
/** The step bar entry a page falls under: itself, or the last one before it. */
function barEntry(id: PageId): PageId {
  for (let i = pageIndex(id); i >= 0; i--) if (!PAGES[i].offBar) return PAGES[i].id;
  return "welcome";
}

/** Pages whose answers live only in this concept, cleared when a jump lands
 *  on or before them. */
const REFLECTION_PAGES: Partial<Record<PageId, string>> = {
  "reflect-time": "time",
  "reflect-ceo": "ceo",
  "reflect-conversation": "conversation",
  "reflect-story": "story",
};

/**
 * Concept 3, or its edit mode: `?edit=1` (from Edit on the Plan) opens it on the direction and
 * ends on the plan, saving what she chose. Everything in between is the same pages.
 */
export function LiteOnboarding() {
  return (
    <Suspense fallback={null}>
      <OnboardingEntry />
    </Suspense>
  );
}

function OnboardingEntry() {
  const editing = useSearchParams().has("edit");
  return <OnboardingGuide key={editing ? "edit" : "new"} edit={editing} />;
}

function OnboardingGuide({ edit }: { edit: boolean }) {
  const flow = useOnboardingFlow();
  const loop = useLoop();
  const roadmapChoices = useRoadmapChoices(loop.id);
  const { state, dispatch } = flow;
  const a = state.answers;
  const headingId = useId();
  const router = useRouter();

  const [pageId, setPageId] = useState<PageId>(edit ? "direction" : "welcome");
  // Which plan is open on the plans page, and on Choose your plan (undefined: ExecEngine's pick).
  const [pickOpen, setPickOpen] = useState<string | null>(null);
  const [recOpen, setRecOpen] = useState<string | null | undefined>(undefined);
  // Changing her direction from the Plan goes the I can't decide way, from the direction.
  const [route, setRoute] = useState<Route>(edit ? "unsure" : "pick");
  const [reflections, setReflections] = useState<Record<string, string>>({});
  // Where she is today: as many as are true, and her own words for Other.
  const [today, setToday] = useState<TodayAnswer>({ picks: [], other: "" });
  // The plan page's read-back, folded to one line until she opens it.
  const [heardOpen, setHeardOpen] = useState(false);
  // The current page's answer drawer: open, folded to a peek, or answered.
  const [chosenMode, setMode] = useState<DrawerMode>("open");
  const { viewport } = useViewport();
  // On web the answers sit beside the question and there is no sheet to fold,
  // so a drawer left folded on a phone reads as open there.
  const mode: DrawerMode = viewport === "web" && chosenMode === "peek" ? "open" : chosenMode;
  // The welcome and the navy steps are navy edge to edge on a phone, so the status bar is too.
  useStatusBarTone((pageId === "welcome" || NAVY_PAGES.has(pageId)) && viewport !== "web" ? "inverse" : "default");
  // The other directions picked, beyond the one to start from.
  const [alsoGoals, setAlsoGoals] = useState<string[]>([]);
  const at = pageIndex(pageId);

  /** Moves on, keeping the shared flow's step in step with the page. */
  function goTo(id: PageId) {
    const next = PAGES[pageIndex(id)];
    if (next.step !== state.step) dispatch({ type: "go-to", step: next.step });
    setPageId(id);
    setMode("open");
  }
  // A plan she picked herself asks its own questions, all after it; I can't
  // decide asks her direction's, the one that can change the plan first.
  const pickedPlan = route === "pick" ? planById(a.planId ?? "") : undefined;
  const questions = pickedPlan ? questionsForPlan(pickedPlan.id) : refinementFor(a.direction ?? "");
  /** The question that can change the plan, asked before it is recommended,
   *  and the ones that only make it the user's own, asked after. */
  const deciding = pickedPlan ? [] : questions.filter((q) => decidesPlanC3(q.id));
  const tailoring = pickedPlan ? questions : questions.filter((q) => !decidesPlanC3(q.id));
  /** Pages this user never sees: questions their direction doesn't get, and
   *  pages reached only from another page. */
  const passed = (p: Page) =>
    Boolean(p.aside) ||
    (route === "pick" && UNSURE_PAGES.includes(p.id)) ||
    (p.id === "decide" && deciding.length === 0) ||
    (p.id.startsWith("t-") && Number(p.id.slice(2)) >= tailoring.length) ||
    // A reflection only comes before a question, so two never run together.
    (p.id === "reflect-ceo" && tailoring.length < 2) ||
    (p.id === "reflect-conversation" && tailoring.length < 3);
  /** The page after `from`, passing over those this user never sees. */
  const pageAfter = (from: PageId) => {
    let i = pageIndex(from) + 1;
    while (i < PAGES.length - 1 && passed(PAGES[i])) i++;
    return PAGES[Math.min(i, PAGES.length - 1)].id;
  };
  // Set when the user goes back from the plan to change an answer: finishing
  // that page brings them straight back to the plan.
  const [returnTo, setReturnTo] = useState<PageId | null>(null);
  // Where the detail questions go back to: the draft, or the longer versions.
  const [detailBack, setDetailBack] = useState<PageId>("draft");
  // The Playbook is introduced once, on the first draft.
  const [playbookSeen, setPlaybookSeen] = useState(false);
  const next = () => {
    if (returnTo && returnTo !== pageId) {
      setReturnTo(null);
      goTo(returnTo);
      return;
    }
    goTo(pageAfter(pageId));
  };
  // Moving on runs in the same tick as the answer that decides which pages
  // remain, so it can land on a page the new answer passes over (a direction
  // with no deciding question, say). Move on from it once the answer is in.
  const landedOnPassed = !PAGES[at].aside && passed(PAGES[at]);
  const latestNext = useRef(next);
  useEffect(() => {
    latestNext.current = next;
  });
  useEffect(() => {
    if (landedOnPassed) latestNext.current();
  }, [landedOnPassed, pageId]);

  useStepNav(edit ? EDIT_STEP_NAV : STEP_NAV, barEntry(pageId), (id) => {
    setReturnTo(null);
    const target = PAGES[pageIndex(id as PageId)];
    flow.jumpTo(target.step);
    if (pageIndex(target.id) <= pageIndex("direction")) setAlsoGoals([]);
    // A jump into I can't decide's pages goes that way; to the plans or before, she chooses again.
    if (UNSURE_PAGES.includes(target.id)) setRoute("unsure");
    else if (pageIndex(target.id) <= pageIndex("pick")) setRoute("pick");
    // What only this concept asks is cleared from the target onward.
    setReflections((all) =>
      Object.fromEntries(
        Object.entries(all).filter(([key]) => {
          const owner = (Object.keys(REFLECTION_PAGES) as PageId[]).find((p) => REFLECTION_PAGES[p] === key);
          return owner ? pageIndex(owner) < pageIndex(target.id) : true;
        })
      )
    );
    setPageId(target.id);
    setMode("open");
  });

  // Focus moves to the new page's heading, never on first paint.
  const previous = useRef(pageId);
  useEffect(() => {
    if (previous.current === pageId) return;
    previous.current = pageId;
    document.getElementById(headingId)?.focus();
  }, [pageId, headingId]);

  /* ---- What ExecEngine has learned, in the order it learned it: the summary
     on the last page. */
  const direction = a.direction ?? "";
  // The recommendation as the answers so far leave it, or the plan chosen.
  const verdict = direction ? recommendC3(direction, a.refinement) : null;
  const chosen = planById(a.planId ?? "");
  const plan = chosen ?? verdict?.plan ?? null;
  const sharpened = isSharpened(a.positioning);
  // The answers the plan is built from, each with the page to change it on.
  const heardRows: { label: string; value: string; target: PageId }[] = [];
  const todaySaid = todayValue(today);
  if (todaySaid) heardRows.push({ label: GUIDE_C3.today.heard, value: todaySaid, target: "today" });
  if (direction)
    heardRows.push({
      label: GUIDE_C3.plan.heardDirection,
      value: alsoGoals.length ? `${direction}, and ${joinGoals(alsoGoals)}` : direction,
      target: "direction",
    });
  questions.forEach((question) => {
    const { chosen: picked, typed } = parseAnswer(question, a.refinement[question.id]);
    const value = [...picked.map((o) => o.label), ...(typed ? [typed] : [])].join(", ");
    if (!value) return;
    heardRows.push({
      label: question.question,
      value,
      target: deciding.includes(question) ? "decide" : (`t-${tailoring.indexOf(question)}` as PageId),
    });
  });
  /** Where the page sits. The running file was cut from the pages by decision
   *  on 2026-09-24; what ExecEngine learned is shown once, as the summary on the
   *  last page. Progress came back on 2026-11-12 as a line with no words. */
  function frame(): Frame {
    // Every question sits in its sky panel; a page without a drawer ignores it.
    const glow = GLOW_FOR[pageId];
    if (!edit) return { headingId, sky: true, glow, progress: progressAt(pageId, route) };
    return {
      headingId,
      sky: true,
      glow,
      part: EDIT_FLOW_COPY.part,
      file: (
        <Link href={toLite(EDIT_FLOW_COPY.backTo)} className="link">
          {EDIT_FLOW_COPY.cancel}
        </Link>
      ),
    };
  }

  /** Home, with its first-visit tour: from the plan page, or once the first draft is saved. */
  function goHome() {
    router.push(toLite(`${DONE_C1.homeHref}?tour=1`));
  }

  /** Saves what she chose and takes her back to her plan: her direction, and her plan if it is another. */
  function finishEdit() {
    const said = direction || loop.account.direction;
    loopActions.updateAccount({ direction: said, towardShort: undefined });
    const next = roadmapAfterEdit(loop, roadmapChoices, plan?.id ?? loop.account.plan.id, said !== loop.account.direction);
    if (next) saveRoadmap(loop.id, next);
    router.push(toLite(EDIT_FLOW_COPY.backTo));
  }

  switch (pageId) {
    case "welcome": {
      // Both ways in (Kate, 2026-11-13): someone with an account goes to Login.
      const logIn = (
        <p className="guide__login">
          {GUIDE_C3.welcome.haveAccount}{" "}
          <Link className="link" href={liteHref("login", "concept-1")}>
            {GUIDE_C3.welcome.logIn}
          </Link>
        </p>
      );
      // On web the welcome splits, as Login's does: the wordmark and the serif
      // line on a dark panel, the statement and the way in on the sheet.
      if (viewport === "web")
        return (
          <WelcomeSplit
            quote={GUIDE_C3.welcome.quote}
            title={GUIDE_C3.welcome.title}
            description={GUIDE_C3.welcome.lede}
            headingId={headingId}
            primaryLabel={GUIDE_C3.welcome.cta}
            onPrimary={next}
            footer={logIn}
            centred
          />
        );
      return (
        <GuidePage
          cover
          wordmark
          headingId={headingId}
          title={GUIDE_C3.welcome.title}
          lede={GUIDE_C3.welcome.lede}
          primaryLabel={GUIDE_C3.welcome.cta}
          onPrimary={next}
          after={logIn}
        >
          <p className="guide__quote">{GUIDE_C3.welcome.quote}</p>
        </GuidePage>
      );
    }

    case "about": {
      const c = GUIDE_C3.about;
      return (
        <GuidePage
          {...frame()}
          navy
          kicker={c.kicker}
          title={c.title}
          lede={c.lede}
          primaryLabel={c.cta}
          onPrimary={next}
        >
          <ProductIntro points={c.points} toolsLabel={c.toolsLabel} tools={c.tools} privacy={c.privacy} />
        </GuidePage>
      );
    }

    case "account":
      return (
        <AccountPage
          flow={flow}
          frame={frame()}
          onDone={(confirmed) => (confirmed ? next() : goTo("verify"))}
        />
      );

    case "verify":
      return (
        <VerifyPage
          flow={flow}
          behind={<AccountPage flow={flow} frame={frame()} onDone={() => {}} />}
          onDone={next}
          onOtherAddress={() => goTo("account")}
        />
      );

    case "north":
      return (
        <NorthStar
          frame={{ headingId, progress: progressAt(pageId, route) }}
          onDone={(said) => {
            // Get started (Kate, 2 Dec): straight into her plan, which opens on a welcome.
            dispatch({ type: "set-direction", direction: said.direction, source: said.source });
            loopActions.updateAccount({
              direction: said.direction,
              jobTitle: said.role || undefined,
              towardShort: undefined,
              towardVerb: undefined,
            });
            saveNorthStar({ statement: said.statement, direction: said.direction });
            router.push(`${liteHref("plan", "concept-3")}?${WELCOME_PARAM}=1`);
          }}
        />
      );

    case "pick": {
      const c = GUIDE_C3.pick;
      return (
        <GuidePage {...frame()} navy kicker={c.kicker} title={c.title} lede={c.lede}>
          {/* Each plan opens in place to say why it's hers, with Use this plan, which moves on at once
              (Kate, 2026-11-13). I can't decide is a link at the foot of the list, not pinned. */}
          <div className="plan-set plan-set--choose">
            {PLAN_TEMPLATES.map((template) => (
              <PlanOption
                key={template.id}
                plan={template}
                open={pickOpen === template.id}
                onToggle={() => setPickOpen((open) => (open === template.id ? null : template.id))}
                signsLabel={c.signs}
                useLabel={c.cta}
                onUse={() => {
                  dispatch({ type: "select-plan", planId: template.id, source: "chosen" });
                  setRoute("pick");
                  goTo("reflect-time");
                }}
              />
            ))}
            <button
              type="button"
              className="link plan-set__unsure"
              onClick={() => {
                setRoute("unsure");
                goTo("today");
              }}
            >
              {c.unsure}
            </button>
          </div>
        </GuidePage>
      );
    }

    case "today":
      return <TodayPage frame={frame()} drawer={{ mode, setMode }} value={today} onChange={setToday} onDone={next} />;

    case "direction":
      return (
        <DirectionPage
          flow={flow}
          frame={frame()}
          drawer={{ mode, setMode }}
          also={alsoGoals}
          onAlso={setAlsoGoals}
          onDone={next}
          current={edit ? loop.account.direction : undefined}
        />
      );

    case "rec": {
      const c = GUIDE_C3.rec;
      if (!plan) return null;
      // She chooses, with ExecEngine's pick marked, first and chosen to start
      // with (Kate, 2026-11-12). Made once, from where she is, her direction
      // and the question that decides it; the questions after make it hers.
      const made = recommendC3(direction, a.refinement);
      const reason = [todayReadbackC3(today.picks, today.other), recommendationReasonC3(direction, a.refinement, made)]
        .filter(Boolean)
        .join(" ");
      const ordered = [
        { ...made.plan, rationale: reason },
        ...PLAN_TEMPLATES.filter((template) => template.id !== made.plan.id),
      ];
      // The same cards as the plans page, ExecEngine's pick first and open (Kate, 2026-11-13).
      const open = recOpen === undefined ? made.plan.id : recOpen;
      return (
        <GuidePage {...frame()} navy kicker={c.kicker} title={c.title} lede={c.lede}>
          <div className="plan-set plan-set--choose">
            {ordered.map((template) => (
              <PlanOption
                key={template.id}
                plan={template}
                open={open === template.id}
                onToggle={() => setRecOpen(open === template.id ? null : template.id)}
                recommended={template.id === made.plan.id}
                reason={template.id === made.plan.id ? template.rationale : undefined}
                signsLabel={GUIDE_C3.pick.signs}
                useLabel={c.cta}
                onUse={() => {
                  dispatch({
                    type: "select-plan",
                    planId: template.id,
                    source: template.id === made.plan.id ? "recommended" : "switched",
                  });
                  next();
                }}
              />
            ))}
          </div>
        </GuidePage>
      );
    }

    case "reflect-time":
    case "reflect-ceo":
    case "reflect-conversation":
    case "reflect-story": {
      const key = REFLECTION_PAGES[pageId]!;
      const c =
        key === "time"
          ? GUIDE_C3.reflect.time
          : key === "ceo"
            ? GUIDE_C3.reflect2.ceo
            : key === "story"
              ? GUIDE_C3.story.reflect
              : GUIDE_C3.reflect2.conversation;
      return (
        <ReflectPage
          frame={frame()}
          drawer={{ mode, setMode }}
          copy={c}
          value={reflections[key]}
          onChange={(value) => setReflections((all) => ({ ...all, [key]: value }))}
          onDone={
            key === "story"
              ? () => {
                  flow.withDelay("drafting", () => {});
                  next();
                }
              : next
          }
        />
      );
    }

    case "decide":
    case "t-0":
    case "t-1":
    case "t-2": {
      const question = pageId === "decide" ? deciding[0] : tailoring[Number(pageId.slice(2))];
      if (!question) return null;
      return (
        <QuestionPage
          key={question.id}
          flow={flow}
          frame={frame()}
          drawer={{ mode, setMode }}
          question={question}
          kicker={
            pageId === "decide"
              ? GUIDE_C3.decide.kicker
              : pickedPlan
                ? `${GUIDE_C3.questions.kicker} \u00b7 ${pickedPlan.name}`
                : GUIDE_C3.questions.kicker
          }
          // On a plan she picked, the question that names her goal is answered, never skipped.
          setsGoal={Boolean(pickedPlan) && setsGoal(question.id)}
          onDone={next}
        />
      );
    }

    case "plan-week": {
      if (!plan) return null;
      const c = GUIDE_C3.plan;
      // Every stage the Plan page and Home count, the one the brief adds included, so all three say the same.
      const stages = roadmapFor(plan.id);
      const goal = pickedPlan ? goalForPlan(pickedPlan.id, a.refinement) : towardFor(direction);
      // Stage 1's work as Home shows it, under the same heading, so Home is no surprise.
      const horizons = HORIZONS.map((horizon) => ({
        label: horizon.label,
        span: c.spans[horizon.id],
        items: ACTIONS.filter((action) => action.horizon === horizon.id && action.status === "accepted").map(
          (action) => action.title
        ),
      }));
      return (
        <GuidePage
          {...frame()}
          // No progress line: this page is what the setup made, not a step in it.
          progress={undefined}
          navy
          title={c.title(plan.name)}
          primaryLabel={edit ? EDIT_FLOW_COPY.save : undefined}
          onPrimary={edit ? finishEdit : undefined}
          // The first step's button is the page's one button; home is a text link under it all.
          foot={
            edit ? undefined : (
              <button type="button" className="link guide__home-link" onClick={goHome}>
                {c.home}
              </button>
            )
          }
        >
          <PlanPath
            nowLabel={c.nowLabel}
            stage={c.stage(stages.length, stages[0]?.title ?? "")}
            first={{ label: c.firstLabel, title: plan.thisWeek?.title ?? "", line: c.firstLine(goal) }}
            thenLabel={c.thenLabel}
            stepCount={c.stepCount}
            firstAction={
              edit ? undefined : (
                <Button fullWidth onClick={() => goTo("reflect-story")}>
                  {c.start}
                </Button>
              )
            }
            horizons={horizons}
            together={c.together}
            stages={stages.map((stage) => ({ title: stage.title, done: stage.milestone || undefined }))}
            goal={goal.charAt(0).toUpperCase() + goal.slice(1)}
            doneLabel={c.doneLabel}
            aheadLabel={c.aheadLabel}
            aheadCount={c.aheadCount(Math.max(stages.length - 1, 0))}
            next={c.next}
          />
          {heardRows.length ? (
            <section className="guide__heard-rows" aria-label={c.heardLabel}>
              <div className="plan-path__heard-toggle">
                <span>{c.heardToggle(heardRows.length)}</span>
                <button
                  type="button"
                  className="link"
                  aria-expanded={heardOpen}
                  aria-controls={`${headingId}-heard`}
                  onClick={() => setHeardOpen((open) => !open)}
                >
                  {heardOpen ? c.heardClose : c.heardOpen}
                </button>
              </div>
              {/* Drawn only when open: the card's display rule would outrank [hidden]. */}
              {heardOpen ? (
              <div className="card card--reads" id={`${headingId}-heard`}>
                {heardRows.map((row) => (
                  <Said
                    key={row.label}
                    inCard
                    label={row.label}
                    value={row.value}
                    onChange={() => {
                      // A question changes in place and comes back here; a new
                      // direction starts the questions again.
                      if (row.target !== "direction") setReturnTo("plan-week");
                      goTo(row.target);
                    }}
                  />
                ))}
              </div>
              ) : null}
            </section>
          ) : null}
        </GuidePage>
      );
    }

    case "draft": {
      const c = GUIDE_C3.story.draft;
      if (flow.generating === "drafting")
        return (
          <GuidePage {...frame()} navy kicker={GUIDE_C3.story.kicker} title={c.writing}>
            <GeneratingState label={c.writing} />
          </GuidePage>
        );
      const saveAndFinish = () => {
        dispatch({ type: "save-artifact" });
        goHome();
      };
      return (
        <DraftPage
          flow={flow}
          frame={frame()}
          plan={plan}
          lede={sharpened ? c.ledeSharpened : c.ledeStart}
          intro={playbookSeen ? undefined : GUIDE_C3.story.playbookIntro}
          onDetail={() => {
            setPlaybookSeen(true);
            setDetailBack("draft");
            goTo("sharpen");
          }}
          onVersions={() => {
            setPlaybookSeen(true);
            goTo("versions");
          }}
          onLater={() => {
            setPlaybookSeen(true);
            saveAndFinish();
          }}
        />
      );
    }

    case "sharpen":
      return (
        <SharpenPage
          flow={flow}
          frame={frame()}
          drawer={{ mode, setMode }}
          onDone={() => {
            // The draft is rewritten from what was added; the longer versions
            // simply read it.
            if (detailBack === "draft") flow.withDelay("drafting", () => {});
            goTo(detailBack);
          }}
        />
      );

    case "versions":
      return (
        <VersionsPage
          flow={flow}
          frame={frame()}
          drawer={{ mode, setMode }}
          onDetail={() => {
            setDetailBack("versions");
            goTo("sharpen");
          }}
          onBack={() => goTo("draft")}
          onSave={() => {
            dispatch({ type: "save-artifact" });
            goHome();
          }}
        />
      );
  }
}

/** What every page component is handed. */
interface PageProps {
  flow: OnboardingFlow;
  frame: Frame;
  drawer: DrawerControl;
  onDone: () => void;
}

/** Folds the drawer to its peek, or brings it back. */
const toggle = (drawer: DrawerControl) => () => drawer.setMode(drawer.mode === "open" ? "peek" : "open");

/** What the user said, back on the page, with the way to change it. */
/** What she said, with Change at the top right. On its own it sits in a card;
 *  `inCard` when a reads card already holds it. */
function Said({
  value,
  onChange,
  label,
  inCard = false,
}: {
  value: string;
  onChange: () => void;
  label?: string;
  inCard?: boolean;
}) {
  const said = (
    <div className="guide__said">
      <div className="read-head">
        <span className="guide__said-label">{label ?? GUIDE_C3.drawer.said}</span>
        <button
          type="button"
          className="edit-link"
          aria-label={`${GUIDE_C3.drawer.change}: ${label ?? GUIDE_C3.drawer.said}`}
          onClick={onChange}
        >
          <span className="edit-link__label">{GUIDE_C3.drawer.change}</span>
        </button>
      </div>
      <span className="guide__said-value">{value}</span>
    </div>
  );
  return inCard ? said : <div className="card card--reads">{said}</div>;
}

/**
 * The account: Google or Apple, or a personal email, and the invite code,
 * which everyone has (Kate, 2026-11-12). A work address is asked against, not
 * refused, and a code only changes who pays. A typed address is confirmed by a code on the next page; Google and
 * Apple, as on Login, have confirmed theirs, so `onDone` says which it was.
 */
function AccountPage({
  flow,
  frame,
  onDone,
}: Omit<PageProps, "onDone" | "drawer"> & { onDone: (confirmed: boolean) => void }) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.account;
  const names = LOGIN_COPY.signIn.providers;
  const [email, setEmail] = useState(state.answers.email ?? "");
  const [code, setCode] = useState(state.answers.inviteCode ?? "");
  // Google or Apple, once an account is picked in its window.
  const [route, setRoute] = useState<AccountRoute>(state.answers.accountRoute ?? "email");
  const [picker, setPicker] = useState<Provider | null>(null);
  // Everyone has an invite code, so it is a required field of its own (Kate, 2026-11-12).
  const [codeError, setCodeError] = useState(false);
  const [verdict, setVerdict] = useState<ReturnType<typeof checkEmail> | null>(null);
  const codeBox = useRef<HTMLDivElement>(null);
  const emailBox = useRef<HTMLDivElement>(null);
  // Set by Change on a Google or Apple address: the field it gives way to
  // takes the cursor, so focus is not lost with the button.
  const refocus = useRef(false);
  useEffect(() => {
    if (route !== "email" || !refocus.current) return;
    refocus.current = false;
    emailBox.current?.querySelector("input")?.focus();
  }, [route]);

  const via = route === "email" ? null : route;

  const ready = Boolean(email.trim()) && Boolean(code.trim());

  function submit() {
    if (!ready) return;
    const codeOk = isValidInviteCode(code);
    const check = checkEmail(email);
    setCodeError(!codeOk);
    setVerdict(check === "ok" ? null : check);
    if (!codeOk || check !== "ok") return;
    const address = email.trim();
    // Confirmed already: Google or Apple, or the address the code confirmed.
    const confirmed = via !== null || (state.answers.emailVerified && state.answers.email === address);
    dispatch({ type: "set-invite-code", code: code.trim() });
    dispatch({ type: "set-email", email: address, route });
    onDone(confirmed);
  }

  // Lite: the account is set up on the page itself, not in a drawer
  // (Kate, 2026-12-02). Continue stays pinned at the page's foot.
  return (
    <>
      <GuidePage
        {...frame}
        kicker={c.kicker}
        title={c.title}
        primaryLabel={c.cta}
        primaryDisabled={!ready}
        onPrimary={submit}
      >
        <div className="lite-account">
            {via ? (
              <Said
                label={c.viaLabel(names[via])}
                value={email}
                onChange={() => {
                  refocus.current = true;
                  setRoute("email");
                  setEmail("");
                }}
              />
            ) : (
              <>
                <ProviderButtons onChoose={setPicker} />
                <p className="login__or">{c.or}</p>
                <div ref={emailBox}>
                  <Input
                    label={c.ask}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    hint={c.emailHint}
                    value={email}
                    error={
                      verdict === "empty"
                        ? "We need an email address to create the account."
                        : verdict === "malformed"
                          ? "That does not look like an email address."
                          : undefined
                    }
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setVerdict(null);
                    }}
                  />
                </div>
              </>
            )}
            <div ref={codeBox}>
              <Input
                label={c.inviteField}
                required
                autoComplete="off"
                hint={c.inviteHint}
                value={code}
                onChange={(event) => {
                  setCode(event.target.value);
                  setCodeError(false);
                }}
              />
            </div>
            {codeError ? (
              <Notice tone="explain" title="We do not recognize that code" live>
                Check it against the invitation you were sent. A code only changes who pays, never what you get.
              </Notice>
            ) : null}
        </div>
      </GuidePage>
      <Sheet
        open={picker !== null}
        onClose={() => setPicker(null)}
        label={picker ? LOGIN_COPY.picker.heading(names[picker]) : ""}
      >
        {picker ? (
          <DetailPanel
            heading={LOGIN_COPY.picker.heading(names[picker])}
            headingId="account-picker-heading"
            lead={c.pickerLede(names[picker])}
            onClose={() => setPicker(null)}
          >
            <AccountPicker
              accounts={SIGNUP_PROVIDER_ACCOUNTS[picker]}
              onChoose={(account) => {
                const picked = SIGNUP_PROVIDER_ACCOUNTS[picker].find((a) => a.id === account.id);
                if (!picked) return;
                setEmail(picked.email);
                setVerdict(null);
                setRoute(picker);
                setPicker(null);
              }}
            />
            <p className="login__small">{LOGIN_PROVISIONAL.marks}</p>
          </DetailPanel>
        ) : null}
      </Sheet>
    </>
  );
}

/**
 * Confirming a typed address: the same 6-digit code as Login, emailed and
 * typed here. The email arrives a moment later as the phone's notification;
 * tapping it opens the drawn email. Login's wrong and expired code screens
 * are used here too (2026-10-08): only the code in the email confirms the
 * address, five wrong tries or the email's "open it again later" show the
 * code expired.
 */
function VerifyPage({
  flow,
  behind,
  onDone,
  onOtherAddress,
}: Pick<PageProps, "flow" | "onDone"> & { behind: ReactNode; onOtherAddress: () => void }) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.verify;
  const email = state.answers.email ?? "";
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const [tries, setTries] = useState(0);
  const [expired, setExpired] = useState(false);
  const codeBox = useRef<HTMLDivElement>(null);
  const [arrived, setArrived] = useState(false);
  const [reading, setReading] = useState(false);
  const [resendLeft, setResendLeft] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");

  // The email arrives a moment after it is sent, and again after a resend.
  useEffect(() => {
    if (arrived || expired) return;
    const timer = window.setTimeout(() => {
      setArrived(true);
      setMessage(c.arrived);
    }, EMAIL_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [arrived, expired, c.arrived]);

  // The resend waits a little, so it cannot be pressed over and over.
  useEffect(() => {
    if (resendLeft <= 0) return;
    const timer = window.setTimeout(() => setResendLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendLeft]);

  // Expired and back is a change of screen, so focus goes to its heading.
  const wasExpired = useRef(expired);
  useEffect(() => {
    if (wasExpired.current === expired) return;
    wasExpired.current = expired;
    document.getElementById("verify-heading")?.focus();
  }, [expired]);

  function confirm() {
    if (code.length !== 6) return;
    if (!isAcceptedCode(code)) {
      // As on Login: the boxes clear and the cursor goes back to the first.
      // After five wrong tries the code stops working.
      const used = tries + 1;
      setTries(used);
      setCode("");
      if (used >= WRONG_CODE_TRIES) {
        setExpired(true);
        return;
      }
      setWrong(true);
      codeBox.current?.querySelector("input")?.focus();
      return;
    }
    dispatch({ type: "verify-email" });
    onDone();
  }

  /** A new code: the cells cleared, and the email on its way again. */
  function send() {
    setCode("");
    setWrong(false);
    setTries(0);
    setExpired(false);
    setArrived(false);
    setReading(false);
    setResendLeft(RESEND_SECONDS);
  }

  // Lite (Kate, 2026-12-02): a modal over the Account page she just filled
  // in, which stays in view behind it, in place of a page with a drawer. The
  // card rises in and its rows build one after another; the email arrives
  // inside it, above the code. Closing it goes back to Account.
  const headingId = "verify-heading";
  const resend = () => {
    send();
    setMessage(c.resent);
  };
  return (
    <>
      {behind}
      <Sheet
        open={!reading}
        onClose={onOtherAddress}
        label={expired ? LOGIN_COPY.expired.heading : c.title}
        className="sheet--modal lite-verify"
      >
        <button type="button" className="lite-modal__close" title={c.otherAddress} onClick={onOtherAddress}>
          <Icon name="close" size={20} />
          <span className="u-visually-hidden">{c.otherAddress}</span>
        </button>
        <p className="t-eyebrow lite-modal__kicker">{c.kicker}</p>
        {expired ? (
          <>
            <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
              {LOGIN_COPY.expired.heading}
            </h2>
            <p className="lite-modal__lede">{c.expiredLede(email)}</p>
            <div className="lite-modal__actions">
              <Button fullWidth onClick={resend}>
                {LOGIN_COPY.expired.send}
              </Button>
              <Button variant="secondary" fullWidth onClick={onOtherAddress}>
                {c.otherAddress}
              </Button>
            </div>
          </>
        ) : (
          <>
            <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
              {c.title}
            </h2>
            <p className="lite-modal__lede">{c.lede(email)}</p>
            <p className="login__small">{c.why}</p>
            {arrived ? (
              <div className="lite-verify__arrived">
                <MailNotification
                  from={LOGIN_COPY.email.from}
                  subject={c.email.subject}
                  preview={c.email.preview}
                  onOpen={() => setReading(true)}
                />
              </div>
            ) : null}
            <div ref={codeBox}>
              <CodeField
                label={c.ask}
                value={code}
                error={wrong ? LOGIN_COPY.inbox.wrongCode : undefined}
                onChange={(value) => {
                  setCode(value);
                  setWrong(false);
                }}
              />
            </div>
            {/* One line, to keep the card short enough for the page behind to show. */}
            <p className="login__small lite-verify__help">
              {c.nothing}{" "}
              {resendLeft > 0 ? (
                c.resendIn(resendLeft)
              ) : (
                <button type="button" className="login__link" onClick={resend}>
                  {c.resend}
                </button>
              )}
            </p>
            <div className="lite-modal__actions">
              <Button fullWidth disabled={code.length !== 6} onClick={confirm}>
                {c.cta}
              </Button>
            </div>
          </>
        )}
      </Sheet>
      <Sheet open={reading} onClose={() => setReading(false)} label={c.email.subject} className="sheet--tall">
        {reading ? (
          <SignInEmail
            email={email}
            code={SIGN_IN_CODE}
            message={c.email}
            headingId="verify-email-heading"
            onBack={() => setReading(false)}
            onExpired={() => {
              setReading(false);
              setExpired(true);
            }}
          />
        ) : null}
      </Sheet>
      <output className="u-visually-hidden">{message}</output>
    </>
  );
}

/**
 * Where the user wants to go, picked from a list: as many as are true, by
 * decision on 2026-09-24, with no typing or voice here. The plan, its
 * questions and the read-back work from one direction, so when more than one
 * is picked the drawer asks which matters most, and the rest are kept in
 * view rather than lost.
 */
/** Where she is today, and her own words when none of the answers fits. */
interface TodayAnswer {
  picks: string[];
  other: string;
}

/** What she said, as the plan page reads it back: her picks, with her own
 *  words in place of "Other". */
function todayValue(answer: TodayAnswer): string {
  const c = GUIDE_C3.today;
  // In the list's order, whatever order they were ticked in; her own words last.
  const order: readonly string[] = [...c.options, c.other];
  return [...answer.picks]
    .sort((x, y) => order.indexOf(x) - order.indexOf(y))
    .map((pick) => (pick === c.other ? answer.other.trim() : pick))
    .filter(Boolean)
    .join(", ");
}

/**
 * Where are you today? (Kate, 2026-11-12). Her situation at work, as many as
 * are true, each answer with a tick box. "Other" stands in for "None of these?
 * Show me more options": ticked, it opens a field for her own words and puts
 * the cursor in it. Next waits for an answer, and for words if Other is ticked.
 */
function TodayPage({
  frame,
  drawer,
  value,
  onChange,
  onDone,
}: Pick<PageProps, "frame" | "drawer" | "onDone"> & { value: TodayAnswer; onChange: (next: TodayAnswer) => void }) {
  const c = GUIDE_C3.today;
  const d = GUIDE_C3.drawer;
  const otherOn = value.picks.includes(c.other);
  const otherBox = useRef<HTMLDivElement>(null);
  // Set when Other is ticked: the field it opens takes the cursor once drawn.
  const focusOther = useRef(false);
  useEffect(() => {
    if (!otherOn || !focusOther.current) return;
    focusOther.current = false;
    otherBox.current?.querySelector("input")?.focus();
  }, [otherOn]);
  const ready = value.picks.length > 0 && (!otherOn || Boolean(value.other.trim()));
  const options = [...c.options, c.other];
  return (
    <GuidePage
      {...frame}
      kicker={c.kicker}
      title={c.title}
      lede={c.lede}
      why={c.why}
      drawer={
        <AnswerDrawer
          question={c.title}
          questionId={frame.headingId}
          open={drawer.mode === "open"}
          onToggle={toggle(drawer)}
          peekStatus={value.picks.length ? `${value.picks.length} picked` : d.peek}
          primaryLabel={c.cta}
          primaryDisabled={!ready}
          onPrimary={() => ready && onDone()}
        >
          <ChipGroup
            label={c.title}
            labelHidden
            options={options}
            value={value.picks}
            equalWidth
            max={options.length}
            onChange={(picks) => {
              if (picks.includes(c.other) && !otherOn) focusOther.current = true;
              onChange({ picks, other: picks.includes(c.other) ? value.other : "" });
            }}
          />
          {otherOn ? (
            <div ref={otherBox}>
              <Input label={c.otherField} value={value.other} onChange={(event) => onChange({ ...value, other: event.target.value })} />
            </div>
          ) : null}
        </AnswerDrawer>
      }
    />
  );
}

function DirectionPage({
  flow,
  frame,
  drawer,
  also,
  onAlso,
  onDone,
  current,
}: PageProps & { also: string[]; onAlso: (goals: string[]) => void; current?: string }) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.direction;
  const d = GUIDE_C3.drawer;
  const allPrompts = [...DIRECTION_PROMPTS_C1, ...DIRECTION_MORE_C3];
  // "I'm not sure yet" shows with the first five, not behind "Show me more options" (Kate, 2026-11-12).
  const unsure = DIRECTION_MORE_C3.filter((p) => p.id === "unsure");
  const first = [...DIRECTION_PROMPTS_C1, ...unsure];
  const held = DIRECTION_MORE_C3.filter((p) => p.id !== "unsure");
  const labels = (list: typeof allPrompts) => list.map((p) => p.label);
  const promptFor = (text: string) => allPrompts.find((p) => p.label === text || p.text === text);

  // What was answered before, if the user comes back: the lead first, then the
  // rest. A narrower version stands for the option it came from.
  const earlierLead = state.answers.direction;
  const earlier = earlierLead ? [promptFor(baseDirection(earlierLead))?.label ?? earlierLead, ...also] : [];
  const [picks, setPicks] = useState<string[]>(earlier.filter((item) => promptFor(item)));
  const [more, setMore] = useState(earlier.some((item) => held.some((p) => p.label === item)));
  // The second question's answer: one of the narrower versions.
  const [lead, setLead] = useState<string | null>(earlierLead && isNarrowedDirection(earlierLead) ? earlierLead : null);
  const [asking, setAsking] = useState(false);

  // Every pick has two narrower versions to choose between.
  const optionsLeft = picks.flatMap((label) => DIRECTION_NARROWER_C3[promptFor(label)!.text]);
  const leadChosen = lead && optionsLeft.includes(lead) ? lead : null;

  function finish(first: string) {
    const parent = promptFor(baseDirection(first))?.label;
    dispatch({ type: "set-direction", direction: first, source: "prompted" });
    onAlso(picks.filter((label) => label !== parent));
    onDone();
  }

  const options = [...labels(first), ...(more ? labels(held) : [])];
  const several = picks.length > 1;
  const onlyUnsure = !several && picks.length === 1 && unsure.some((p) => p.label === picks[0]);
  const open = drawer.mode === "open";
  return (
    <GuidePage
      {...frame}
      kicker={c.kicker}
      title={asking ? (several ? c.first : c.narrowTitle) : c.title}
      lede={asking ? (several ? c.firstLede : onlyUnsure ? c.narrowUnsureLede : c.narrowLede) : c.lede}
      why={asking ? (several ? c.firstWhy : c.narrowWhy) : c.why}
      // Changing it from the Plan: what it says now, and a way to keep it.
      {...(current && !asking
        ? {
            children: (
              <>
                <p className="guide__next">{EDIT_FLOW_COPY.now(current)}</p>
                <p className="guide__next">{EDIT_FLOW_COPY.stays}</p>
                <div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      dispatch({ type: "set-direction", direction: current, source: "free" });
                      onDone();
                    }}
                  >
                    {EDIT_FLOW_COPY.keep}
                  </Button>
                </div>
              </>
            ),
          }
        : {})}
      drawer={
        asking ? (
          <AnswerDrawer
            key="first"
            question={several ? c.first : c.narrowTitle}
            questionId={frame.headingId}
            open={open}
            onToggle={toggle(drawer)}
            primaryLabel={d.continue}
            primaryDisabled={!leadChosen}
            onPrimary={() => leadChosen && finish(leadChosen)}
            secondaryLabel={d.back}
            onSecondary={() => setAsking(false)}
          >
            {picks.map((label) => (
              <ChipGroup
                key={label}
                label={label}
                options={DIRECTION_NARROWER_C3[promptFor(label)!.text]}
                equalWidth
                value={leadChosen ? [leadChosen] : []}
                onChange={(next) => setLead(next[0] ?? null)}
              />
            ))}
          </AnswerDrawer>
        ) : (
          <AnswerDrawer
            key="picks"
            question={c.title}
            questionId={frame.headingId}
            open={open}
            onToggle={toggle(drawer)}
            peekStatus={picks.length ? `${picks.length} picked` : d.peek}
            primaryLabel={several ? c.whichFirst : c.narrow}
            primaryDisabled={!picks.length}
            onPrimary={() => setAsking(true)}
          >
            <ChipGroup
              label={c.title}
              labelHidden
              options={options}
              value={picks}
              equalWidth
              max={options.length}
              onChange={setPicks}
            />
            {more ? null : (
              <Button variant="ghost" size="sm" onClick={() => setMore(true)}>
                {c.more}
              </Button>
            )}
          </AnswerDrawer>
        )
      }
    />
  );
}

/** "a, b and c", in lower case, for saying picked goals in a sentence. */
function joinGoals(goals: string[]): string {
  const said = goals.map((goal) => (/^C-suite|^I\b/.test(goal) ? goal : goal.charAt(0).toLowerCase() + goal.slice(1)));
  return said.length > 1 ? `${said.slice(0, -1).join(", ")} and ${said[said.length - 1]}` : said[0];
}

type ReflectCopy =
  | typeof GUIDE_C3.story.reflect
  | typeof GUIDE_C3.reflect.time
  | typeof GUIDE_C3.reflect2.ceo
  | typeof GUIDE_C3.reflect2.conversation;

/**
 * A question to sit with: not needed for the plan, asked to make the user
 * reflect. Answered in the drawer; once answered, the drawer drops away and
 * the reply lands on the page, with a fact where there is one.
 */
function ReflectPage({
  frame,
  drawer,
  copy,
  value,
  onChange,
  onDone,
}: {
  frame: Frame;
  drawer: DrawerControl;
  copy: ReflectCopy;
  value?: string;
  onChange: (value: string) => void;
  onDone: () => void;
}) {
  const index = copy.options.findIndex((option) => option === value);
  const d = GUIDE_C3.drawer;
  const done = drawer.mode === "done" && Boolean(value);
  const open = drawer.mode === "open";
  return (
    <GuidePage
      {...frame}
      kicker={GUIDE_C3.reflect.kicker}
      title={copy.title}
      // Once answered, what the question is for and how to read it are said.
      lede={done ? undefined : copy.lede}
      why={done ? undefined : copy.why}
      className={done ? "guide--answered" : undefined}
      primaryLabel={done ? GUIDE_C3.reflect.cta : undefined}
      onPrimary={onDone}
      drawer={
        done ? undefined : (
          <AnswerDrawer
            question={copy.title}
            questionId={frame.headingId}
            open={open}
            onToggle={toggle(drawer)}
            peekStatus={value ? d.peekAnswered : d.peek}
            primaryLabel={d.answer}
            primaryDisabled={!value}
            onPrimary={() => drawer.setMode("done")}
          >
            <ChipGroup
              label={copy.title}
              labelHidden
              options={copy.options}
              equalWidth
              value={value ? [value] : []}
              onChange={(next) => onChange(next[0] ?? "")}
            />
          </AnswerDrawer>
        )
      }
    >
      {done && index >= 0 ? (
        <>
          <Said value={value!} onChange={() => drawer.setMode("open")} />
          <ReflectionReply from={GUIDE_C3.from} text={copy.replies[index]} fact={copy.fact} />
        </>
      ) : null}
    </GuidePage>
  );
}

/**
 * One question, answered in the drawer, then on to the next page. Nothing is
 * said back: a question that decides the plan is asked before the
 * recommendation, so no answer reverses it, and the rest only make the plan
 * the user's own. A typed answer is kept in the user's words.
 */
function QuestionPage({
  flow,
  frame,
  drawer,
  question,
  kicker,
  setsGoal: namesGoal = false,
  onDone,
}: {
  flow: OnboardingFlow;
  frame: Frame;
  drawer: DrawerControl;
  question: TailoredQuestion;
  kicker: string;
  /** It names her goal: no Skip, and its why says so. */
  setsGoal?: boolean;
  onDone: () => void;
}) {
  const { state, dispatch } = flow;
  const c = GUIDE_C3.questions;
  const d = GUIDE_C3.drawer;
  const value = state.answers.refinement[question.id];
  const everyOption = answerOptions(question);
  const multi = Boolean(question.multi);
  const parsed = parseAnswer(question, value);
  const chosenValues = parsed.chosen.map((o) => o.value);
  // Held-back options come out when none of the first ones fit, or when an
  // answer chosen earlier is one of them.
  const [more, setMore] = useState(parsed.chosen.some((o) => question.more?.includes(o)));
  const open = drawer.mode === "open";

  function answer(next: string) {
    dispatch({ type: "answer-refinement", id: question.id, value: next });
  }

  return (
    <GuidePage
      {...frame}
      kicker={kicker}
      title={question.question}
      lede={multi ? c.multiLede : undefined}
      why={(namesGoal ? c.goalWhy[question.id] : undefined) ?? c.why[question.id] ?? c.whyDefault}
      drawer={
        <AnswerDrawer
          question={question.question}
          questionId={frame.headingId}
          open={open}
          onToggle={toggle(drawer)}
          peekStatus={value ? d.peekAnswered : d.peek}
          primaryLabel={d.next}
          primaryDisabled={!chosenValues.length}
          onPrimary={onDone}
          secondaryLabel={namesGoal ? undefined : c.skip}
          onSecondary={
            namesGoal
              ? undefined
              : () => {
                  dispatch({ type: "note-skip", id: question.id });
                  onDone();
                }
          }
        >
          <ChipGroup
            label={question.question}
            labelHidden
            options={(more ? everyOption : question.options).map((o) => o.label)}
            equalWidth
            max={multi ? everyOption.length : 1}
            value={parsed.chosen.map((o) => o.label)}
            onChange={(next) => {
              const values = next
                .map((label) => everyOption.find((o) => o.label === label)?.value)
                .filter((v): v is string => Boolean(v));
              answer(encodeAnswer(values, ""));
            }}
          />
          {question.more && !more ? (
            <Button variant="ghost" size="sm" onClick={() => setMore(true)}>
              {c.more}
            </Button>
          ) : null}
        </AnswerDrawer>
      }
    />
  );
}

/** Where a hand edit of the draft is kept, with the builder's other edits. */
const DRAFT_EDIT = "draft";

/** The facts the draft is written from: what the user gave when sharpening,
 *  with a connected LinkedIn's role standing in until they give their own. */
function draftFacts(inputs: PositioningInputs) {
  return { role: inputs.role, own: inputs.own, result: inputs.result };
}

/**
 * The first draft, written from what the user has said. Under it, the ways
 * on are equal choices, so leaving the rest for later reads as a real one:
 * add detail now, build longer versions, or save it and come back.
 */
function DraftPage({
  flow,
  frame,
  plan,
  lede,
  intro,
  onDetail,
  onVersions,
  onLater,
}: {
  flow: OnboardingFlow;
  frame: Frame;
  plan: PlanTemplate | null;
  lede: string;
  /** Where this is, said once. */
  intro?: string;
  onDetail: () => void;
  onVersions: () => void;
  onLater: () => void;
}) {
  const { state, dispatch } = flow;
  const inputs = state.answers.positioning;
  const c = GUIDE_C3.story.draft;
  const [editing, setEditing] = useState(false);
  const text = firstDraftFor(state.answers.direction ?? "", state.answers.refinement, draftFacts(inputs));
  const sharpened = isSharpened(inputs);
  return (
    <GuidePage
      {...frame}
      navy
      kicker={GUIDE_C3.story.kicker}
      title={c.title}
      lede={lede}
      why={c.why}
      foot={
        editing ? undefined : (
          <NextSteps
            label={c.next.label}
            steps={[
              { label: c.next.detail.label, detail: c.next.detail.detail, onChoose: onDetail },
              { label: c.next.versions.label, detail: c.next.versions.detail, onChoose: onVersions },
              { label: c.next.later.label, detail: c.next.later.detail, onChoose: onLater },
            ]}
          />
        )
      }
    >
      <StoryDraft
        key={text}
        label={sharpened ? DRAFT_C1.sharpenedLabel : DRAFT_C1.label}
        text={text}
        edited={inputs.edits[DRAFT_EDIT]}
        onSaveEdit={(own) =>
          dispatch({ type: "set-positioning", patch: { edits: { ...inputs.edits, [DRAFT_EDIT]: own } } })
        }
        onEditingChange={setEditing}
        usesLabel={DRAFT_C1.usesLabel}
        uses={plan?.uses ?? []}
        actions={<ExportLinks actions={DRAFT_EXPORTS} />}
      />
      {intro ? <p className="guide__next">{intro}</p> : null}
    </GuidePage>
  );
}

/**
 * The same story in three lengths. A fact ExecEngine doesn't know yet is a
 * marked gap rather than something made up; the drawer asks for the few a
 * bio needs that the draft didn't (name, team size, strengths), and "add more
 * detail" covers the role and a result.
 */
function VersionsPage({
  flow,
  frame,
  drawer,
  onDetail,
  onBack,
  onSave,
}: {
  flow: OnboardingFlow;
  frame: Frame;
  drawer: DrawerControl;
  onDetail: () => void;
  onBack: () => void;
  onSave: () => void;
}) {
  const { state, dispatch } = flow;
  const inputs = state.answers.positioning;
  const c = GUIDE_C3.story.versions;
  const p = POSITIONING_C1;
  const { viewport } = useViewport();
  // On web the fields sit right beside the bio, so it fills in as they are
  // answered and there is no button. On phone and tablet the drawer covers
  // the bio, so a button applies what was typed.
  const live = viewport === "web";
  const [length, setLength] = useState<BioLength>("medium");
  const [name, setName] = useState(inputs.name);
  const [teamSize, setTeamSize] = useState(inputs.teamSize);
  const [strengths, setStrengths] = useState<string[]>(inputs.strengths);
  const [updated, setUpdated] = useState(false);
  const goal = goalFor(state.answers.direction ?? "");
  const segments = bioFor(live ? { ...inputs, name: name.trim(), teamSize, strengths } : inputs, goal, length);
  const hasGaps = segments.some((segment) => "gap" in segment);
  // The fields are offered if the bio had gaps on arrival, and stay for as
  // long as the person is on the page, even once the last gap is filled.
  const [offerFields] = useState(() => bioFor(inputs, goal, "long").some((segment) => "gap" in segment));
  const open = drawer.mode === "open";
  /** A change to a field: kept at once on web. */
  const change = (patch: { name?: string; teamSize?: string; strengths?: string[] }) => {
    setUpdated(false);
    if (live) dispatch({ type: "set-positioning", patch });
  };
  return (
    <GuidePage
      {...frame}
      kicker={GUIDE_C3.story.kicker}
      title={c.title}
      lede={c.lede}
      primaryLabel={c.save}
      onPrimary={onSave}
      secondaryLabel={c.back}
      onSecondary={onBack}
      drawer={
        offerFields ? (
          <AnswerDrawer
            question={c.fill.ask}
            questionId={frame.headingId}
            open={open}
            onToggle={toggle(drawer)}
            peekStatus={c.fill.peek}
            webTitle={c.fill.ask}
            hideActions={live}
            primaryLabel={c.fill.cta}
            onPrimary={() => {
              dispatch({ type: "set-positioning", patch: { name: name.trim(), teamSize, strengths } });
              setUpdated(true);
              drawer.setMode("peek");
            }}
          >
            <Input
              label={c.fill.name}
              autoComplete="name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                change({ name: event.target.value.trim() });
              }}
            />
            <ChipGroup
              label={c.fill.team}
              options={p.team.options}
              value={teamSize ? [teamSize] : []}
              onChange={(next) => {
                setTeamSize(next[0] ?? "");
                change({ teamSize: next[0] ?? "" });
              }}
            />
            <ChipGroup
              label={c.fill.strengths}
              note={p.strengths.note}
              options={p.strengths.options}
              value={strengths}
              max={p.strengths.max}
              onChange={(next) => {
                setStrengths(next);
                change({ strengths: next });
              }}
            />
          </AnswerDrawer>
        ) : undefined
      }
    >
      <ToggleGroup
        label={c.lengthLabel}
        shape="chips"
        value={length}
        onChange={(next) => setLength(next as BioLength)}
        options={(Object.keys(p.lengths) as BioLength[]).map((key) => ({ value: key, label: p.lengths[key] }))}
      />
      <StoryText segments={segments} />
      <output className="u-visually-hidden">{updated ? c.fill.updated : ""}</output>
      {hasGaps ? (
        <p className="guide__next">
          {c.gapNote}{" "}
          <button type="button" className="guide__said-change" onClick={onDetail}>
            {GUIDE_C3.story.draft.sharpen}
          </button>
        </p>
      ) : null}
      <ExportLinks actions={DRAFT_EXPORTS} />
    </GuidePage>
  );
}

/**
 * Sharpening: role, scope and a result, asked one at a time in the drawer,
 * each skippable, with what good looks like for the one being asked. Nothing
 * is saved until "Update my draft", so backing out loses nothing.
 */
function SharpenPage({
  flow,
  frame,
  drawer,
  onDone,
}: PageProps) {
  const { state, dispatch } = flow;
  const inputs = state.answers.positioning;
  const p = POSITIONING_C1;
  const c = GUIDE_C3.story;
  const d = GUIDE_C3.drawer;
  const [role, setRole] = useState(inputs.role);
  const [own, setOwn] = useState(inputs.own);
  const [result, setResult] = useState(inputs.result);
  const [index, setIndex] = useState(0);

  const steps = [
    { ask: c.asks.role, value: role, set: setRole, placeholder: p.role.placeholder, good: c.doing.good },
    { ask: c.asks.own, value: own, set: setOwn, placeholder: p.own.placeholder, good: c.doing.good },
    { ask: c.asks.result, value: result, set: setResult, placeholder: p.result.placeholder, good: c.known.good },
  ];
  const current = steps[index];
  const last = index === steps.length - 1;
  const open = drawer.mode === "open";

  function finish() {
    // The draft is rewritten from the facts, so a hand edit is replaced.
    const edits = { ...inputs.edits };
    delete edits[DRAFT_EDIT];
    dispatch({
      type: "set-positioning",
      patch: { role: role.trim(), own: own.trim(), result: result.trim(), edits },
    });
    onDone();
  }
  const forward = () => (last ? finish() : setIndex(index + 1));

  return (
    <GuidePage
      {...frame}
      kicker={c.kicker}
      title={c.sharpen.title}
      lede={c.sharpen.lede}
      why={c.sharpen.why}
      drawer={
        <AnswerDrawer
          key={index}
          question={current.ask}
          questionId={frame.headingId}
          step={`${index + 1} of ${steps.length}`}
          open={open}
          onToggle={toggle(drawer)}
          primaryLabel={last ? c.sharpen.cta : d.next}
          onPrimary={forward}
          secondaryLabel={d.skip}
          onSecondary={() => {
            current.set("");
            forward();
          }}
          autoFocusField
        >
          <Input
            label={current.ask}
            placeholder={current.placeholder}
            multiline={last}
            rows={last ? 2 : undefined}
            value={current.value}
            onChange={(event) => current.set(event.target.value)}
          />
        </AnswerDrawer>
      }
    >
      <GoodExample label={c.goodLabel} whyLabel={c.goodWhy} {...current.good} />
    </GuidePage>
  );
}

export default LiteOnboarding;
