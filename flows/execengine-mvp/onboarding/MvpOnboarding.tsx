"use client";

import { Suspense, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { CloseButton } from "@/components/primitives/CloseButton";
import { CodeField } from "@/components/form/CodeField";
import { Input } from "@/components/form/Input";
import { Sheet } from "@/components/layout/Sheet";
import { AccountPicker } from "@/components/login/AccountPicker";
import { ProviderButtons } from "@/components/login/ProviderButtons";
import { DetailPanel } from "@/components/profile/DetailPanel";
import { GuidePage, type SkyGlow } from "@/components/onboarding/GuidePage";
import { Notice } from "@/components/onboarding/Notice";
import { Button } from "@/components/primitives/Button";
import {
  useOnboardingFlow,
  type AccountRoute,
  type OnboardingFlow,
  type OnboardingStep,
} from "./shared";
import { loopActions } from "@/lib/loop-store";
import { useLoop } from "@/lib/loop-store";
import { conceptHref } from "@/lib/manifest";
import { nextRole, saveNorthStar, useNorthStar } from "@/flows/execengine-mvp/north-star";
import { seedCheckIn } from "@/flows/execengine-mvp/phone/home/check-in-store";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import { startDay } from "@/flows/execengine-mvp/store";
import { resetWelcome } from "@/flows/execengine-mvp/phone/home/welcome-seen";
import { NorthStar } from "./NorthStar";
import { clearKept, keep, readKept, useClient } from "./resume";
import type { OnboardingState } from "./shared/state";
import { OnboardingSteps } from "@/components/onboarding/OnboardingSteps";
import { VERIFY_WHY } from "@/mock/eric";
import { useStatusBarTone } from "@/lib/device-tone";
import { useStepNav } from "@/lib/step-nav";
import { useViewport } from "@/lib/viewport-context";
import {
  GUIDE_C3,
  SIGNUP_PROVIDER_ACCOUNTS,
  checkEmail,
} from "@/mock/onboarding";
import {
  LOGIN_COPY,
  LOGIN_PROVISIONAL,
  RESEND_SECONDS,
  type Provider,
} from "@/mock/login";

/**
 * ExecEngine MVP's onboarding: Erik Lite's, copied here so his stays as it is, with no plan page at
 * the end. Looks Good saves her Positioning Statement, her role today and what she told Refine It
 * into the MVP's north star, and goes to Home.
 *
 * Erik Lite's note: ExecEngine Lite's onboarding, cut down from Concept 3: Welcome, What ExecEngine is,
 * Account (and Check your email for a typed address), Your north star, and Your plan, where it ends.
 * Picking a plan, I can't decide's long way, the reflections, the questions, the old plan page and
 * the first story draft are cut. The real onboarding (flows/onboarding) keeps all of them.
 *
 * Pages map to the shared step they belong to, so a step-bar jump fills in everything before it.
 */
// Erik Lite: no What ExecEngine is page; the welcome goes straight to Account.
// No Your plan page either; Ready to Go goes to Day 1 Home.
type PageId = "welcome" | "account" | "verify" | "north";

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
  { id: "account", label: "Account", step: "account" },
  // The emailed code, for a typed address only: Google and Apple have
  // confirmed theirs, so Account moves past it (2026-10-08).
  { id: "verify", label: "Check your email", step: "account", offBar: true, aside: true },
  // Lite: her north star, as a conversation: where she is and where she's going.
  { id: "north", label: "Positioning Statement", step: "direction" },
];

type Frame = Pick<ComponentProps<typeof GuidePage>, "headingId" | "part" | "file" | "sky" | "glow">;

/** The sky's glow moves round the panel from one page to the next. */
const GLOW_FOR: Partial<Record<PageId, SkyGlow>> = {
  account: "top-right",
  verify: "bottom-right",
};


const STEP_NAV = PAGES.filter((page) => !page.offBar).map((page) => ({ id: page.id, label: page.label }));
/** Changing her direction from the Plan: her north star again. */
const EDIT_STEP_NAV = STEP_NAV.filter((entry) => entry.id === "north");
const pageIndex = (id: PageId) => PAGES.findIndex((page) => page.id === id);
/** The step bar entry a page falls under: itself, or the last one before it. */
function barEntry(id: PageId): PageId {
  for (let i = pageIndex(id); i >= 0; i--) if (!PAGES[i].offBar) return PAGES[i].id;
  return "welcome";
}

/**
 * The MVP's onboarding, or its edit mode: `?edit=1` opens it on her north star, and Looks Good saves
 * it and goes back to Presence.
 */
export function MvpOnboarding() {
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
  const today = useLoop().today;
  // Reopened from Presence: her aspired role as Presence shows it, set or suggested.
  const saved = useNorthStar();
  const suggestedAspired = saved && saved.aspiredRole === undefined ? nextRole(saved.role) : null;
  const aspiredBefore = edit && saved ? { role: saved.aspiredRole ?? suggestedAspired ?? "", suggested: suggestedAspired !== null } : undefined;
  const { state, dispatch } = flow;
  const headingId = useId();
  const router = useRouter();

  // Changing her direction from the Plan opens on her north star.
  const [pageId, setPageId] = useState<PageId>(edit ? "north" : "welcome");
  const { viewport } = useViewport();
  // Every page opens dark on a phone, the welcome edge to edge and the rest under the dark steps
  // bar, so the status bar is too.
  useStatusBarTone(viewport !== "web" ? "inverse" : "default");

  /** Moves on, keeping the shared flow's step in step with the page. */
  function goTo(id: PageId) {
    const target = PAGES[pageIndex(id)];
    if (target.step !== state.step) dispatch({ type: "go-to", step: target.step });
    setPageId(id);
  }
  /** The next page she moves on to, passing pages reached only from another. */
  const next = () => {
    let i = pageIndex(pageId) + 1;
    while (i < PAGES.length - 1 && PAGES[i].aside) i++;
    goTo(PAGES[Math.min(i, PAGES.length - 1)].id);
  };

  // Left part way, she comes back on the page she left, with what she had said. Not when changing
  // her statement later.
  const client = useClient();
  const [resumed, setResumed] = useState(edit);
  if (client && !resumed) {
    setResumed(true);
    const kept = readKept();
    const page = PAGES.find((p) => p.id === kept?.page);
    if (page && kept?.flow) {
      dispatch({ type: "jump", state: kept.flow as OnboardingState });
      setPageId(page.id);
    }
  }
  useEffect(() => {
    if (resumed && !edit) keep({ page: pageId, flow: state });
  }, [resumed, edit, pageId, state]);

  useStepNav(edit ? EDIT_STEP_NAV : STEP_NAV, barEntry(pageId), (id) => {
    const target = PAGES[pageIndex(id as PageId)];
    flow.jumpTo(target.step);
    setPageId(target.id);
  });

  // Focus moves to the new page's heading, never on first paint.
  const previous = useRef(pageId);
  useEffect(() => {
    if (previous.current === pageId) return;
    previous.current = pageId;
    document.getElementById(headingId)?.focus();
  }, [pageId, headingId]);

  function frame(): Frame {
    return { headingId, sky: true, glow: GLOW_FOR[pageId] };
  }

  switch (pageId) {
    case "welcome": {
      // Both ways in: someone with an account goes to Login.
      const logIn = (
        <p className="guide__login">
          {GUIDE_C3.welcome.haveAccount}{" "}
          <Link className="link" href={conceptHref("execengine-mvp", "login")}>
            {GUIDE_C3.welcome.logIn}
          </Link>
        </p>
      );
      // Erik Lite: one screen on web too, not split. Splitting the statement from its
      // serif line across two panels broke the message apart; on web it is the phone's dark cover,
      // larger and centred (styles/app.css, [data-viewport="web"] .erik-welcome).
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
          className="erik-welcome"
        >
          <p className="guide__quote">{GUIDE_C3.welcome.quote}</p>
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
          frame={{ headingId }}
          steps={!edit}
          aspiredBefore={aspiredBefore}
          onDone={(said) => {
            // Get started: her direction and role are saved, then her plan.
            dispatch({ type: "set-direction", direction: said.direction, source: said.source });
            loopActions.updateAccount({
              direction: said.direction,
              jobTitle: said.role || undefined,
              towardShort: undefined,
              towardVerb: undefined,
            });
            // Her statement, her role today and what she told Refine It: Presence's Who you are
            // takes her growth goals, her leadership impact and her obstacle.
            const answers = (id: string) => said.deeper[id] ?? [];
            saveNorthStar(
              {
                statement: said.statement,
                direction: said.direction,
                role: said.role,
                aspiredRole: said.aspiredRole,
                goals: answers("growth"),
                strengths: [],
                impact: answers("impact"),
                obstacles: answers("obstacle"),
                story: said.resume ? ["resume", "linkedin"] : [],
                startedOn: today,
              },
              { revisit: edit }
            );
            // Changing it later goes back to Presence.
            if (edit) return router.push(sectionHref("presence"));
            // Ready to Go: Home on Day 1, with its first-visit welcome. What she told go deeper
            // comes back in her first weekly check-in, to check.
            startDay(1);
            resetWelcome();
            clearKept();
            seedCheckIn(Object.fromEntries(Object.entries(said.deeper).map(([id, all]) => [id, all.join(", ")]).filter(([, a]) => a)));
            router.push(sectionHref("home"));
          }}
        />
      );

  }
}

/** What every page component is handed. */
interface PageProps {
  flow: OnboardingFlow;
  frame: Frame;
  onDone: () => void;
}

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
 * which everyone has. A work address is asked against, not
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
  // Everyone has an invite code, so it is a required field of its own.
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

  // Erik Lite, for demos: anything typed, or nothing, goes on.
  // No check on the address or the invite code. A typed address still goes
  // to the emailed code, which takes any six digits.
  const ready = true;

  function submit() {
    setCodeError(false);
    setVerdict(null);
    dispatch({ type: "set-invite-code", code: code.trim() });
    dispatch({ type: "set-email", email: email.trim(), route });
    onDone(via !== null);
  }

  // Lite: the account is set up on the page itself, not in a drawer.
  // Continue stays pinned at the page's foot.
  return (
    <>
      <OnboardingSteps at={0} />
      <GuidePage
        {...frame}
        // Erik Lite: the dark header the Positioning Statement pages open with.
        className="north erik-north erik-account"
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
                <p className="login__small">Use a personal account, so it stays yours.</p>
                <p className="login__small">{c.or}</p>
                <div ref={emailBox}>
                  <Input
                    label={c.ask}
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    hint="Use your personal address so your account always stays with you."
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
 * Confirming a typed address: the same 6-digit code as Login, typed here. In the prototype no
 * email is drawn: any six digits confirm it and move on, so a demo never waits on an inbox.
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
  const [resendLeft, setResendLeft] = useState(RESEND_SECONDS);
  const [message, setMessage] = useState("");

  // The resend waits a little, so it cannot be pressed over and over.
  useEffect(() => {
    if (resendLeft <= 0) return;
    const timer = window.setTimeout(() => setResendLeft((n) => n - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [resendLeft]);

  function confirm() {
    if (code.length !== 6) return;
    dispatch({ type: "verify-email" });
    onDone();
  }

  function resend() {
    setCode("");
    setResendLeft(RESEND_SECONDS);
    setMessage(c.resent);
  }

  // Lite: a modal over the Account page she just filled in, which stays in view behind it.
  // Closing it goes back to Account.
  const headingId = "verify-heading";
  return (
    <>
      {behind}
      <Sheet open onClose={onOtherAddress} label={c.title} size="modal" className="lite-verify">
        <CloseButton className="lite-modal__close" label={c.otherAddress} onClick={onOtherAddress} />
        <p className="t-eyebrow lite-modal__kicker">{c.kicker}</p>
        <h2 className="lite-modal__title" id={headingId} tabIndex={-1}>
          {c.title}
        </h2>
        <p className="lite-modal__lede">{c.lede(email)}</p>
        <p className="login__small">{VERIFY_WHY}</p>
        <CodeField label={c.ask} value={code} onChange={setCode} />
        {/* One line, to keep the card short enough for the page behind to show. */}
        <p className="login__small lite-verify__help">
          {c.nothing}{" "}
          {resendLeft > 0 ? (
            c.resendIn(resendLeft)
          ) : (
            <button type="button" className="link" onClick={resend}>
              {c.resend}
            </button>
          )}
        </p>
        <div className="lite-modal__actions">
          <Button fullWidth disabled={code.length !== 6} onClick={confirm}>
            {c.cta}
          </Button>
        </div>
      </Sheet>
      <output className="u-visually-hidden">{message}</output>
    </>
  );
}

export default MvpOnboarding;
