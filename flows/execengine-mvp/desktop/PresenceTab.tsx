"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CloseButton } from "@/components/primitives/CloseButton";
import { shortCapsDate } from "@/components/dates";
import { Input } from "@/components/form/Input";
import { MicButton } from "@/components/form/MicButton";
import { useDictation } from "@/flows/execengine-mvp/onboarding/shared/useDictation";
import { VOICE } from "@/flows/execengine-mvp/voice-samples";
import { NumberField } from "@/components/form/NumberField";
import { SignalPicture } from "@/components/homepage/SignalPicture";
import { PageNote } from "@/components/layout/PageNote";
import { Sheet } from "@/components/layout/Sheet";
import { TextLink } from "@/components/primitives/TextLink";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { nextRole, saveRoleToday, updateNorthStar, useNorthStar, useRoleToday, type NorthStarSaved } from "@/flows/execengine-mvp/north-star";
import { useInsightsBox } from "@/lib/insights-box";
import { whenPhrase } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { noteWins, saveSignalReport, useSignalReports } from "@/flows/execengine-mvp/signal-reports";
import { profileFileId, saveProfileFiles, useProfileFiles } from "@/flows/execengine-mvp/phone/profile-files";
import { sectionHref } from "@/flows/execengine-mvp/sections";
import {
  FILL_FROM_FILE,
  filesPhrase,
  PRESENCE_LAYOUT_COPY as L,
  PRESENCE_PROFILE as P,
  SIGNAL_DATA_COPY as SD,
  GOAL_SIGNALS,
  PROOF_POINTS,
  SIGNAL_SOURCES,
  type SignalSourceId,
  type WhoBoxId,
} from "@/mock/desktop";
import { FillFromFile, type FillFromFileStatus } from "@/components/presence/FillFromFile";
import { StatementCard } from "@/components/presence/StatementCard";
import { PastWeeks, type PastWeek } from "@/components/presence/PastWeeks";
import { CheckInChat } from "@/flows/execengine-mvp/phone/home/CheckInChat";
import { boxAnswers, questionFor, saveAnswer, useCheckIns } from "@/flows/execengine-mvp/phone/home/check-in-store";
import { WeekReview } from "@/flows/execengine-mvp/phone/home/WeekReview";
import { CHECK_INS_TAKEN_AS_HAD, PAST_WEEKS, PAST_WEEKS_COPY as PW, type WeekReviewWeek } from "@/flows/execengine-mvp/phone/home/week-review";
import { useOpenWin } from "./open-win";
import { notify, setWinDone, useHome } from "@/flows/execengine-mvp/store";
import { dayDate } from "@/flows/execengine-mvp/phone/home/home-days";
import { useSignalNumbers } from "./signal-numbers";
import { type SignalWin } from "./signal-wins";
import { Panel } from "@/components/layout/Panel";
import { Disc } from "@/components/primitives/Disc";
import { StepActions } from "@/components/onboarding/StepActions";

const num = (s: string | number) => (typeof s === "number" ? s : Number(String(s).replace(/[^\d.-]/g, "")) || 0);
const fmt = (n: number) => n.toLocaleString("en-US");
/** For the read: not added yet first, then not moved since she started, then grown least. */
const rank = (s: { now: number | null; start: number | null; grew: number }) =>
  s.now === null ? -1 : s.start ? s.grew / s.start : s.grew;
const lines = (text: string) =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
/** Core Strengths are short phrases, written as a line and separated by commas (13 Dec); the
 *  other lists hold sentences that may have commas of their own, so Return starts the next one. */
const byComma = (id: BoxId) => id === "strengths";
const items = (id: BoxId, text: string) =>
  byComma(id)
    ? text
        .split(/[,\n]/)
        .map((l) => l.trim())
        .filter(Boolean)
    : lines(text);

/** Her boxes: Who you are's, and Success in 12 months, which only the check-in fills in besides. */
type BoxId = WhoBoxId | "success";
type ListBoxId = Exclude<BoxId, "direction">;

const isImage = (file: string) => /\.(png|jpe?g|heic|gif|webp)$/i.test(file);
/** Leadership impact starts from her resume: ExecEngine reads her results out of it, and the box
 *  says so until she edits it. */
const FROM_RESUME = "From your resume";
/** Core Strengths and Leadership Impact once ExecEngine has filled them in from what she shared. */
const fromFiles = (files: readonly string[]) =>
  files.length > 1 ? "From your files" : isImage(files[0] ?? "") ? "From your screenshot" : "From your file";
/** A file of hers in the Content Library: Yours, with it open. */
const libraryHref = (name: string) => `${sectionHref("library")}&show=own&open=${profileFileId(name)}`;
/** After a tag that links to her files, for screen readers. */
const TAG_LINK = "(opens in your Content Library)";
/** How long the prototype takes to "read" what she shared. */
const READ_MS = 1600;

/** The box across the top of Presence: her Positioning Statement. */
const STATEMENT = "Your Positioning Statement";

export type PresenceGo = (typeof SIGNAL_SOURCES)[number]["goTo"];

/**
 * One card of Who you are: its heading, Edit at the top right (it opens the card in a modal), a line
 * under the heading when the card says what ExecEngine does with it, then what she said. Empty (she
 * skipped it, or cleared it), the card is dashed and says what filling it in will do for her, with an
 * example and an Add button in place of Edit.
 */
function WhoBox({
  id,
  heading,
  sub,
  tag,
  empty,
  onEdit,
  children,
}: {
  id: BoxId;
  heading: string;
  sub?: string;
  /** Where what's in it came from, when she didn't type it: her resume, or what she shared. It
   *  links to that file in her Content Library while it is there. */
  tag?: { label: string; href?: string };
  /** Nothing in it yet: what it will do for her, an example, and the button that adds it. */
  empty?: { why: string; example: string; add: string };
  onEdit: () => void;
  children: ReactNode;
}) {
  const headingId = `who-${id}-heading`;
  if (empty) {
    // Nothing in it yet: the same library Panel as a filled box (13 Dec: no dashed edge), with what
    // filling it in will do for her, an example, and the button that adds it in place of Edit.
    return (
      <Panel tone="strip" className="who-box who-box--empty" headingLevel={4} title={heading} headingId={headingId}>
        <p className="desk-section__text">{empty.why}</p>
        <p className="who-box__example">{empty.example}</p>
        <Button variant="secondary" size="sm" className="who-box__add" onClick={onEdit}>
          <Icon name="plus" size={16} />
          {empty.add}
        </Button>
      </Panel>
    );
  }
  return (
    <Panel
      tone="strip"
      className="who-box"
      headingLevel={4}
      title={heading}
      headingId={headingId}
      action={
        <Button variant="ghost" size="sm" className="who-box__edit" onClick={onEdit}>
          {L.edit}
          <span className="u-visually-hidden"> {heading}</span>
        </Button>
      }
    >
      {sub ? <p className="who-box__sub">{sub}</p> : null}
      {children}
      {tag ? (
        // Where the words came from, at the foot under everything (14 Dec): a plain link to that file in her Content Library, with the file's
        // icon, as the file links on Filled in for you; plain words when there is no file to open.
        <p className="who-box__source">
          <Icon name="document" size={16} />
          {tag.href ? (
            <TextLink href={tag.href} srSuffix={TAG_LINK}>
              {tag.label}
            </TextLink>
          ) : (
            <span>{tag.label}</span>
          )}
        </p>
      ) : null}
    </Panel>
  );
}

function Editor({ children, onSave, onCancel, canSave }: { children: ReactNode; onSave: () => void; onCancel: () => void; canSave: boolean }) {
  // Opening, focus goes to the first field.
  const form = useRef<HTMLFormElement>(null);
  // Each text box grows to show all she wrote, so nothing sits hidden below its edge.
  const fit = (area: HTMLTextAreaElement) => {
    area.style.height = "auto";
    area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
  };
  useEffect(() => {
    form.current?.querySelectorAll("textarea").forEach(fit);
    form.current?.querySelector<HTMLElement>("input, textarea")?.focus();
  }, []);
  return (
    <form
      ref={form}
      className="who-box__editor"
      onInput={(event) => {
        if (event.target instanceof HTMLTextAreaElement) fit(event.target);
      }}
      onSubmit={(event) => {
        event.preventDefault();
        if (canSave) onSave();
      }}
    >
      {children}
      {/* The way out is a link beside the one main action, both at the right, as in Filled in for you. */}
      <StepActions className="who-box__actions who-box__actions--editor" secondaryLabel={L.cancel} onSecondary={onCancel} primaryLabel={L.save} primaryType="submit" primaryDisabled={!canSave} />
    </form>
  );
}


/** What each signal is, as a small icon before its name. */
const SIGNAL_ICONS: Record<SignalSourceId, IconName> = {
  linkedin: "linkedin",
  podcast: "mic",
  speaking: "people",
  writing: "pencil",
  events: "calendar",
  press: "document",
};

/** Start me at zero, as on the first Signals page: begin without looking anything up. */
const SD_ZERO = {
  button: "Start me at zero",
  done: "Started at zero. Update your numbers whenever something moves.",
};

/**
 * Presence & Signal Data. Her Positioning Statement across the top in navy: the sentence in her
 * words, then her role today, an arrow and the role she is aiming for, and her latest
 * step under it. Edit opens it in a modal. Under it, Where you stand in the wide column: her six
 * signals as numbers she updates, then ExecEngine's read with buttons that start what it
 * recommends. Who you are in the narrow column: her goals, strengths, impact and obstacles, each
 * box with Edit. No chat in V1, so no Go deeper.
 */
export function PresenceTab(props: {
  headingId: string;
  onGo: (to: PresenceGo) => void;
  openWin?: string | null;
  onOpenedWin?: () => void;
  /** On the phone it is the page, so its heading is the page's. */
  asPage?: boolean;
}) {
  // What she told onboarding, once the browser is read; until then, or without it, the sample.
  const saved = useNorthStar();
  // On her first visit (the dock's first state), the sample has told ExecEngine nothing about
  // herself yet, so the four cards of Who you are show what filling them in will do.
  const firstVisit = useInsightsBox()?.state === "welcome";
  // From Day 3 on she has filled them in.
  const whoFilled = useHome().day > 1;
  return (
    <PresenceTabInner
      key={saved ? "saved" : firstVisit ? `first-visit-${whoFilled}` : "sample"}
      saved={saved}
      firstVisit={firstVisit}
      whoFilled={whoFilled}
      {...props}
    />
  );
}

function PresenceTabInner({
  headingId,
  onGo,
  openWin,
  onOpenedWin,
  saved,
  firstVisit,
  whoFilled,
  asPage,
}: {
  headingId: string;
  asPage?: boolean;
  onGo: (to: PresenceGo) => void;
  /** A win she chose to add from the box on Insights: the form opens with it, once. */
  openWin?: string | null;
  onOpenedWin?: () => void;
  saved: NorthStarSaved | null;
  firstVisit: boolean;
  whoFilled: boolean;
}) {
  const loop = useLoop();
  // Her Signal Picture counts from Day 1, the day after onboarding, as the rest of the MVP does.
  const since = shortCapsDate(dayDate(1));
  const day = useHome().day;
  const checkIns = useCheckIns();
  const [reviewWeek, setReviewWeek] = useState<WeekReviewWeek | null>(null);
  const [checkInDay, setCheckInDay] = useState<number | null>(null);
  // Newest week first. A review once its day has come; a check-in once its day has passed unhad.
  const pastWeeks: PastWeek[] = [...PAST_WEEKS]
    .reverse()
    .map((week) => ({
      id: `week-${week.n}`,
      name: PW.weekName(week.n),
      dates: week.dates,
      items: [
        ...(week.review && week.review.day <= day
          ? [
              {
                kind: "review" as const,
                title: week.review.week.heading,
                detail: week.review.summary,
                action: PW.reviewAction,
                actionName: PW.reviewName(week.n),
                onClick: () => setReviewWeek(week.review!.week),
              },
            ]
          : []),
        ...(week.checkInDay < day && !checkIns.doneDays.includes(week.checkInDay) && !CHECK_INS_TAKEN_AS_HAD.includes(week.checkInDay)
          ? [
              {
                kind: "check-in" as const,
                title: PW.checkInTitle(week.checkInDay === 1),
                detail: PW.checkInDetail,
                action: PW.checkInAction,
                actionName: PW.checkInName(week.n),
                onClick: () => setCheckInDay(week.checkInDay),
              },
            ]
          : []),
      ],
    }))
    .filter((week) => week.items.length > 0);

  // What she has said about herself. Her role today is the one Profile shows, her job title. From
  // onboarding when she went through it (her north star, the aspired role she set here or else the
  // next level up from her role today as a suggestion, Refine It's answers in the four boxes), kept
  // in the browser so edits here stick and onboarding's edit mode starts from them. Else the
  // sample, whose edits hold for the visit.
  const today = useRoleToday();
  const [sample, setSample] = useState({
    direction: loop.account.direction,
    role: P.aspiredRole.role as string,
    roleDetail: P.aspiredRole.detail as string,
    goals: firstVisit && !whoFilled ? [] : ([...P.goals.items] as string[]),
    strengths: firstVisit && !whoFilled ? [] : ([...P.strengths.items] as string[]),
    // From her resume, on the first visit too: the one box ExecEngine fills in for her.
    impact: [...P.impact.items] as string[],
    obstacles: firstVisit && !whoFilled ? [] : ([...P.obstacles.items] as string[]),
  });
  // Her resume and LinkedIn screenshots, as her Content Library keeps them: from onboarding, the
  // sample's, or what she adds here. Her resume is the file that isn't a screenshot.
  const files = useProfileFiles();
  const resume = files.find((f) => !isImage(f));
  const hasResume = Boolean(resume);
  const [sampleImpactOwn, setSampleImpactOwn] = useState(false);
  const suggestion = saved && saved.aspiredRole === undefined ? nextRole(today) : null;
  const whoKept = saved
    ? {
        direction: saved.statement,
        today,
        role: saved.aspiredRole ?? suggestion ?? "",
        suggested: Boolean(suggestion),
        roleDetail: saved.roleDetail ?? "",
        goals: saved.goals,
        strengths: saved.strengths,
        impact: saved.impact.length ? saved.impact : hasResume ? ([...P.impact.items] as string[]) : [],
        obstacles: saved.obstacles,
      }
    : // The sample's impact came from her resume: with her resume gone, so is it, until she adds her own.
      { ...sample, impact: sampleImpactOwn || hasResume ? sample.impact : [], today, suggested: false };
  // One set of answers: what she said in a check-in, or here, over what the boxes kept. Success in
  // 12 months has no other home.
  const said = boxAnswers(useCheckIns());
  const who = {
    ...whoKept,
    goals: said.goals ?? whoKept.goals,
    impact: said.impact ?? whoKept.impact,
    obstacles: said.obstacles ?? whoKept.obstacles,
    success: said.success ?? (saved || (firstVisit && !whoFilled) ? [] : [...P.success.items]),
  };
  const impactFromResume = !said.impact && (saved ? saved.impact.length === 0 && hasResume : !sampleImpactOwn);

  // Filling Core Strengths and Leadership Impact in from her resume and screenshots. In the
  // prototype nothing is read: after a moment both take the sample's. Onboarding reads what she
  // uploads, so with files she lands on Filled in for you. `read` is what was read on this visit,
  // for the tag on the boxes it filled in.
  const [fill, setFill] = useState<{ reading: boolean; read: string[] }>({ reading: false, read: [] });
  const readTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(readTimer.current), []);
  const putStrengthsImpact = (v: { strengths: string[]; impact: string[] }) => {
    if (saved) updateNorthStar(v);
    else setSample((w) => ({ ...w, ...v }));
  };
  const fillFrom = (read: string[]) => {
    setFill({ reading: true, read });
    clearTimeout(readTimer.current);
    readTimer.current = setTimeout(() => {
      putStrengthsImpact({ strengths: [...P.strengths.items], impact: [...P.impact.items] });
      if (!saved) setSampleImpactOwn(true);
      setFill((f) => ({ ...f, reading: false }));
    }, READ_MS);
  };
  // Her first file, from the offer: kept in her Library and read.
  const addFirst = (name: string) => {
    saveProfileFiles([name]);
    fillFrom([name]);
  };
  // Update: the list she is changing, kept only once she saves. Save puts it in her Library and, if
  // anything changed and something is left, fills in again from all of it; with nothing left, what
  // it filled in stays for her to edit.
  const [draftFiles, setDraftFiles] = useState<string[] | null>(null);
  const saveFiles = () => {
    if (!draftFiles) return;
    const changed = draftFiles.join("\n") !== files.join("\n");
    saveProfileFiles(draftFiles);
    setDraftFiles(null);
    if (changed && draftFiles.length) fillFrom(draftFiles);
  };
  const fillStatus: FillFromFileStatus = fill.reading ? "reading" : draftFiles ? "updating" : files.length ? "filled" : "empty";
  // Still in her Library, what it read links there: one file to itself, several to Yours.
  const readHere = fill.read.filter((f) => files.includes(f));
  const filledTag =
    !fill.reading && fill.read.length
      ? {
          label: fromFiles(fill.read),
          href: readHere.length === 1 ? libraryHref(readHere[0]) : readHere.length ? `${sectionHref("library")}&show=own` : undefined,
        }
      : undefined;
  const [editing, setEditing] = useState<BoxId | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  // Her statement can be said instead of typed.
  const statementDictation = useDictation(draft.direction ?? "", (text) => setDraft((d) => ({ ...d, direction: text })), VOICE.northStar);

  const lastEdited = useRef<BoxId | null>(null);
  function edit(id: BoxId) {
    lastEdited.current = id;
    setEditing(id);
    setDraft(
      id === "direction"
        ? { direction: who.direction, today: who.today, role: who.role, roleDetail: who.roleDetail }
        : { list: who[id].join(byComma(id) ? ", " : "\n") }
    );
  }
  function save(id: BoxId) {
    statementDictation.stop();
    if (id === "direction") {
      const role = draft.role.trim();
      const roleDetail = draft.roleDetail.trim();
      const jobTitle = draft.today.trim();
      // One role today, shared with Profile.
      saveRoleToday(jobTitle);
      if (saved)
        updateNorthStar({
          statement: draft.direction.trim(),
          // Left as ExecEngine suggested it, it keeps following her role today.
          aspiredRole: who.suggested && role === who.role ? undefined : role,
          roleDetail,
        });
      else setSample((w) => ({ ...w, direction: draft.direction.trim(), role, roleDetail }));
    } else {
      // One set of answers: what a box holds is what the next check-in goes back over.
      const question = questionFor(id);
      if (question) saveAnswer(question, items(id, draft.list).join("\n"));
      if (id !== "success") {
        if (saved) updateNorthStar({ [id]: items(id, draft.list) });
        else setSample((w) => ({ ...w, [id]: items(id, draft.list) }));
      }
    }
    if (id === "impact" && !saved) setSampleImpactOwn(true);
    // Once she edits what it filled in, it's hers: the callout goes back to its offer.
    if (id === "strengths" || id === "impact") setFill({ reading: false, read: [] });
    setEditing(null);
  }
  const cancel = () => {
    statementDictation.stop();
    setEditing(null);
  };
  const field = (key: string) => ({
    value: draft[key] ?? "",
    onChange: (event: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: event.target.value })),
  });

  // What she has reported herself, kept in the browser: each signal's number today, and where she
  // started for one nothing else had a number for. And the form for all six, while it is open.
  const reportsFor = saved ? "onboarded" : "sample";
  const mine = useSignalReports(reportsFor);
  const [updating, setUpdating] = useState(false);
  const [numDraft, setNumDraft] = useState<Partial<Record<SignalSourceId, string>>>({});
  const [startDraft, setStartDraft] = useState<Partial<Record<SignalSourceId, string>>>({});
  const [fixingStart, setFixingStart] = useState(false);
  // The link gives way to the fields, so focus goes to the first of them.
  const startsBox = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (fixingStart) startsBox.current?.querySelector("input")?.focus();
  }, [fixingStart]);
  const [news, setNews] = useState("");
  const updateButton = useRef<HTMLButtonElement>(null);
  const updateForm = useRef<HTMLFormElement>(null);
  // Opening the form puts focus on the first number; closing it, back on Update your numbers.
  const wasUpdating = useRef(updating);
  useEffect(() => {
    if (updating && !wasUpdating.current) updateForm.current?.querySelector("input")?.focus();
    if (!updating && wasUpdating.current) updateButton.current?.focus();
    wasUpdating.current = updating;
  }, [updating]);

  // Her six signals, as counts (read with the box on Insights), in her words when she came
  // through onboarding.
  // On her first visit she hasn't added any yet: what she adds then holds for the visit, the first
  // number for each being where she started.
  const [firstNumbers, setFirstNumbers] = useState<Partial<Record<SignalSourceId, { start: number; now: number }>>>({});
  const signals = useSignalNumbers(saved).map((s) => {
    const own = firstNumbers[s.id];
    return {
      ...s,
      ...(saved ? { doMore: s.plain?.doMore ?? s.doMore, action: s.plain?.action ?? s.action } : null),
      ...(firstVisit ? { now: own?.now ?? null, start: own?.start ?? null, grew: own ? Math.max(0, own.now - own.start) : 0 } : null),
    };
  });
  // ExecEngine's read, as one next move. It ties itself to her first goal (the sample's is set), or
  // where she is going if she skipped Goals, and suggests the signal that most needs her: first one
  // her goal points at that hasn't moved since she started, then any that hasn't moved, then the
  // one grown least. A signal she hasn't added is asked for, not suggested.
  // On her first visit she has no goals yet: where she is going stands in, until she adds one.
  const ownGoals = Boolean(saved) || firstVisit;
  const aboutGoal = !ownGoals || Boolean(who.goals[0]);
  const goalText = ownGoals ? (who.goals[0] ?? (saved ? saved.direction : who.direction)) : SD.goal;
  const known = signals.filter((s): s is typeof s & { now: number } => s.now !== null);
  const missing = signals.filter((s) => s.now === null);
  const pointsAt = (s: (typeof signals)[number]) => GOAL_SIGNALS[s.id].test(goalText);
  const [first] = [...known].sort(
    (a, b) => rank(a) - rank(b) || Number(pointsAt(b)) - Number(pointsAt(a))
  );
  // Good work: what went up in the save she just made, else what has grown since she started.
  const [justGrew, setJustGrew] = useState<{ label: string; by: string; now: string }[]>([]);
  const grown = signals.filter((s) => s.grew > 0);
  const goodJob = justGrew.length
    ? SD.justGrew(justGrew)
    : grown.length
      ? SD.grewSince(
          grown.slice(0, 2).map((s) => s.label),
          Math.max(0, grown.length - 2)
        )
      : null;

  // A win she logged elsewhere (a pitch that went well, a post she published) that her signals
  // don't show yet: one reminder at a time, newest first, until she adds it or sets it aside.
  // Read with the box on Insights, which can lead with the same one.
  // None yet on her first visit.
  const open = useOpenWin();
  const win = firstVisit ? null : open.win;
  const winSignal = win ? signals.find((s) => s.id === win.signal)! : null;
  const [adding, setAdding] = useState<string | null>(null);

  // Opening the form for a win raises that signal by one, ready to save.
  function startUpdating(from?: SignalWin) {
    setNumDraft(
      Object.fromEntries(
        signals.map((s) => [s.id, from?.signal === s.id ? String((s.now ?? 0) + 1) : s.now === null ? "" : String(s.now)])
      )
    );
    setStartDraft(Object.fromEntries(signals.map((s) => [s.id, s.start === null ? "" : String(s.start)])));
    setFixingStart(false);
    setAdding(from?.id ?? null);
    setNews("");
    setUpdating(true);
  }
  // Add it: ExecEngine adds the win for her, one more on the signal it counts towards, with no
  // form to fill in; what went up shows on the strip, and the green bar says it was added.
  function addWin(from: SignalWin) {
    const s = signals.find((x) => x.id === from.signal);
    if (s) {
      const now = (s.now ?? 0) + 1;
      saveSignalReport(reportsFor, s.id, { now, start: mine[s.id]?.start ?? (s.now === null ? 0 : undefined) });
      setJustGrew(s.now === null ? [] : [{ label: s.label, by: fmt(1), now: fmt(now) }]);
    }
    noteWins(reportsFor, [from.id]);
    // Done on Home too.
    setWinDone(from.id);
    notify("win");
  }
  // Saving keeps where she started; a first number for a signal nothing else knew is where she
  // started.
  function stopUpdating(save: boolean) {
    if (save) {
      const gains: { label: string; by: string; now: string }[] = [];
      for (const s of signals) {
        const typed = numDraft[s.id] ?? "";
        // A corrected Start, only for a signal that has one.
        const typedStart = fixingStart ? (startDraft[s.id] ?? "") : "";
        const fixed = typedStart !== "" && s.start !== null && num(typedStart) !== s.start ? num(typedStart) : undefined;
        if (typed === "" && fixed === undefined) continue;
        const now = typed === "" ? s.now : num(typed);
        if (now === null || (now === s.now && fixed === undefined)) continue;
        if (s.now !== null && now > s.now) gains.push({ label: s.label, by: fmt(now - s.now), now: fmt(now) });
        if (firstVisit) setFirstNumbers((n) => ({ ...n, [s.id]: { start: fixed ?? n[s.id]?.start ?? now, now } }));
        else saveSignalReport(reportsFor, s.id, { now, start: fixed ?? mine[s.id]?.start ?? (s.now === null ? now : undefined) });
      }
      setJustGrew(gains);
      if (adding) noteWins(reportsFor, [adding]);
      setNews(gains.length ? `${L.updated} ${SD.goodJob} ${SD.justGrew(gains)}` : L.updated);
    }
    setUpdating(false);
  }

  // Start me at zero: every signal she hasn't given a number starts at 0, so she can begin
  // without looking anything up, and update as things move.
  function startAtZero() {
    for (const s of signals) {
      if (s.now !== null) continue;
      if (firstVisit) setFirstNumbers((n) => ({ ...n, [s.id]: { start: 0, now: 0 } }));
      else saveSignalReport(reportsFor, s.id, { now: 0, start: 0 });
    }
    setNews(SD_ZERO.done);
  }

  // Sent from the box on Insights with a win: add it, as Add it does here.
  const openedWin = useRef(false);
  useEffect(() => {
    if (openedWin.current || !openWin || win?.id !== openWin) return;
    openedWin.current = true;
    addWin(win);
    onOpenedWin?.();
  });

  // Her results as proof points: the figure first, then what it was and the strength it proves,
  // when the sample knows them and she still lists that strength. Any other result reads as she wrote it.
  const proof = (item: string) => {
    const known = PROOF_POINTS[item];
    return known ? { ...known, proves: who.strengths.includes(known.proves) ? known.proves : undefined } : null;
  };

  const listBox = (id: ListBoxId, heading: string) => (
    <WhoBox
      id={id}
      heading={heading}
      sub={id === "strengths" ? L.strengthsSub : undefined}
      tag={
        (id === "strengths" || id === "impact") && filledTag
          ? filledTag
          : id === "impact" && impactFromResume && resume
            ? { label: FROM_RESUME, href: libraryHref(resume) }
            : undefined
      }
      empty={who[id].length === 0 ? L.empty[id] : undefined}
      onEdit={() => edit(id)}
    >
      {id === "strengths" ? (
        // Words in a line, not chips: nothing here is tapped (Edit changes them). Removable skill
        // pills (LinkedIn-style) are noted as a future library component.
        // A dot before each, clipped off at the start of a line, so dots only ever sit between two.
        <p className="who-box__strengths">
          <span className="who-box__strength-list">
            {who.strengths.map((strength, i) => (
              <span key={strength} className="who-box__strength">
                {i ? <span className="u-visually-hidden">, </span> : null}
                {strength}
              </span>
            ))}
          </span>
        </p>
      ) : id === "impact" ? (
        <ul className="who-box__proofs">
          {who.impact.map((item) => {
            const point = proof(item);
            return (
              <li key={item} className="who-box__proof">
                {point ? (
                  <>
                    <span className="who-box__figure">{point.figure}</span>
                    <span>{point.what}</span>
                    {point.proves ? (
                      <span className="who-box__proves">
                        <b>{L.proves}</b> {point.proves}
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span>{item}</span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        // Her goals and her obstacles are numbered, each in a small circle, so each reads as one of its own.
        <ol className="who-box__numbered list-gap--text">
          {who[id].map((item, index) => (
            <li key={item}>
              {/* The library's count disc (14 Dec; was a pale blue ring). The list numbers it for
                  screen readers, so the disc is hidden from them. */}
              <span className="who-box__num" aria-hidden="true">
                <Disc tone="secondary" count={index + 1} />
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      )}
    </WhoBox>
  );
  const editingList = editing && editing !== "direction" ? editing : null;
  const listHeading = (id: ListBoxId) => P[id].heading;

  const statementCard = (
    <StatementCard
      heading={STATEMENT}
      headingId="who-direction-heading"
      editLabel={L.edit}
      onEdit={() => edit("direction")}
      statement={who.direction || undefined}
      today={who.today}
      headed={who.role}
      roadLabels={{ today: L.today, headed: L.headed, noToday: L.noToday, noHeaded: L.noAspired }}
      // Said on her first day only: by the next, the suggestion is simply where she's headed.
      suggested={who.suggested && day === 1 ? L.suggested : undefined}
    />
  );

  return (
    <div className="desk-presence desk-presence--banner desk-presence--mvp">
      {/* Her north star across the top, Where you stand in the wide column under it, the four
          boxes of Who you are in the narrow one. On the phone the title and the statement share
          the page's glow, as Home's greeting and insight do. */}
      {asPage ? (
        <div className="presence-head">
          <h1 className="ehome__greeting" id={headingId}>
            Presence & Signal Data
          </h1>
          {statementCard}
        </div>
      ) : (
        <>
          <h2 className="desk-panel__heading" id={headingId}>
            Presence & Signal Data
          </h2>
          {statementCard}
        </>
      )}

      <Sheet open={editing === "direction"} onClose={cancel} label={STATEMENT} size="modal" className="north-star-edit"
        // Closing, focus goes back to Edit.
        returnFocusTo={() => document.querySelector<HTMLElement>(".north-star__edit")}
      >
        <CloseButton className="lite-modal__close" label={L.cancel} onClick={cancel} />
        <h2 className="lite-modal__title">{STATEMENT}</h2>
        <p className="lite-modal__lede">{L.editLede}</p>
        <Editor onSave={() => save("direction")} onCancel={cancel} canSave={Boolean(draft.direction?.trim())}>
          <Input label={L.todayField} {...field("today")} />
          <Input label={L.headed} {...field("role")} />
          <Input multiline label={L.roleDetail} {...field("roleDetail")} />
          <Input
            multiline
            label={L.statement}
            {...field("direction")}
            adornment={<MicButton listening={statementDictation.listening} onToggle={statementDictation.toggle} />}
          />
        </Editor>
      </Sheet>

      <Sheet
        open={editingList !== null}
        onClose={cancel}
        label={editingList ? listHeading(editingList) : ""}
        size="modal" className="north-star-edit"
        // Closing, focus goes back to that card's Edit, or its Add.
        returnFocusTo={() =>
          document.getElementById(`who-${lastEdited.current}-heading`)?.closest(".who-box")?.querySelector<HTMLElement>("button") ?? null
        }
      >
        {editingList ? (
          <>
            <CloseButton className="lite-modal__close" label={L.cancel} onClick={cancel} />
            <h2 className="lite-modal__title">{listHeading(editingList)}</h2>
            <p className="lite-modal__lede">{L.empty[editingList].why}</p>
            <Editor onSave={() => save(editingList)} onCancel={cancel} canSave>
              <Input multiline label={listHeading(editingList)} hint={byComma(editingList) ? L.commas : L.perLine} {...field("list")} />
            </Editor>
          </>
        ) : null}
      </Sheet>

      <section className="presence-col" aria-labelledby="presence-where">
        <div className="presence-col__head">
          <h3 className="presence-col__heading" id="presence-where">
            {L.where}
          </h3>
        </div>

        {/* A win to add: the same green note, star in its disc, as Home's (14 Dec; it was a strip
            in the Signal Picture with the spark, which is Workshop's mark). */}
        {win && winSignal ? (
          <PageNote
            className="presence-col__note"
            tone="win"
            icon="star"
            title={SD.winKicker}
            body={
              win.kind === "post"
                ? SD.winPost(win.name, whenPhrase(win.on, loop.today))
                : SD.winPitch(win.name, whenPhrase(win.on, loop.today), winSignal.label)
            }
            action={{
              label: SD.addIt,
              onClick: () => {
                addWin(win);
                updateButton.current?.focus();
              },
            }}
            dismissLabel={SD.notNowName(winSignal.label)}
            onDismiss={() => {
              noteWins(reportsFor, [win.id]);
              updateButton.current?.focus();
            }}
          />
        ) : null}

        {/* What just went up, once she has added it: the same green note, so good news always looks
            the same (14 Dec; it was a strip in the Signal Picture with the spark). */}
        {!(win && winSignal) && goodJob && justGrew.length ? (
          <PageNote
            className="presence-col__note"
            tone="win"
            icon="star"
            title={SD.goodKicker}
            body={goodJob}
            dismissLabel={SD.dismissGood(goodJob)}
            onDismiss={() => setJustGrew([])}
          />
        ) : null}

        {/* Her Signal Picture, as on Home: where she started beside where she is now, and one next
            move at the foot. */}
        <SignalPicture
          name={SD.picture}
          asOf={L.since(since)}
          headingId="presence-signals"
          className="signal-picture--card signal-picture--two-tone"
          thenLabel={SD.start}
          nowLabel={SD.now}
          // Nothing added yet: every signal still shows, at zero, so she sees what ExecEngine tracks.
          rows={signals.map((s) => ({
            id: s.id,
            icon: SIGNAL_ICONS[s.id],
            label: s.label,
            then: known.length === 0 ? "0" : s.start === null ? "–" : fmt(s.start),
            now: known.length === 0 ? "0" : s.now === null ? SD.noNumber : fmt(s.now),
          }))}
          empty={
            updating ? (
              <form
                ref={updateForm}
                className="presence-signals__form"
                onSubmit={(event) => {
                  event.preventDefault();
                  stopUpdating(true);
                }}
              >
                <p className="desk-section__text">{L.updateLead}</p>
                {signals.map((s) => (
                  <NumberField
                    key={s.id}
                    label={s.label}
                    value={numDraft[s.id] ?? ""}
                    onChange={(value) => setNumDraft((d) => ({ ...d, [s.id]: value }))}
                    placeholder=""
                  />
                ))}
                {signals.some((s) => s.start !== null) ? (
                  fixingStart ? (
                    <fieldset className="presence-signals__starts" ref={startsBox}>
                      <legend className="desk-section__text">{L.startLead}</legend>
                      {signals
                        .filter((s) => s.start !== null)
                        .map((s) => (
                          <NumberField
                            key={s.id}
                            label={L.startLabel(s.label)}
                            value={startDraft[s.id] ?? ""}
                            onChange={(value) => setStartDraft((d) => ({ ...d, [s.id]: value }))}
                            placeholder=""
                          />
                        ))}
                    </fieldset>
                  ) : (
                    <button type="button" className="link link--standalone presence-signals__fix" onClick={() => setFixingStart(true)}>
                      {L.fixStart}
                    </button>
                  )
                ) : null}
                <StepActions
                  className="who-box__actions"
                  size={asPage ? undefined : "sm"}
                  secondaryLabel={L.cancel}
                  onSecondary={() => stopUpdating(false)}
                  primaryLabel={L.save}
                  primaryType="submit"
                />
              </form>
            ) : undefined
          }
          footer={
            known.length === 0 ? (
              // Nothing added yet: what adding her numbers will do for her, and the way to.
              <div className="presence-signals__foot">
                <p className="desk-section__text">{SD.pictureEmpty}</p>
                {/* Start me at zero is the way past (a text link, left); Add your numbers the main choice
                    (the button, right, under the thumb): 13 Dec. */}
                <div className="who-box__actions presence-signals__zero">
                  <Button variant="ghost" size={asPage ? undefined : "sm"} onClick={startAtZero}>
                    {SD_ZERO.button}
                  </Button>
                  <Button variant="secondary" size={asPage ? undefined : "sm"} ref={updateButton} onClick={() => startUpdating()}>
                    <Icon name="plus" size={16} />
                    {SD.addMissing}
                  </Button>
                </div>
              </div>
            ) : (
            <div className="presence-signals__foot">
              {missing.length ? <p className="desk-section__text">{SD.missing(missing.map((s) => s.label))}</p> : null}
              {!first ? <p className="desk-section__text">{SD.needs}</p> : null}
              <Button variant="secondary" size="sm" ref={updateButton} onClick={() => startUpdating()}>
                <Icon name="pencil" size={16} />
                {L.update}
              </Button>
            </div>
            )
          }
          next={
            first
              ? {
                  label: SD.nextLabel,
                  title: `${first.doMore.charAt(0).toUpperCase()}${first.doMore.slice(1)}`,
                  // Without a goal of her own, it quotes where she's headed, as the statement above names it.
                  why: SD.nextWhy(aboutGoal ? "goal" : "direction", aboutGoal ? goalText : who.role || goalText, first.grew === 0 ? first.label : undefined),
                  onClick: () => onGo(first.goTo),
                  actionLabel: first.action,
                }
              : undefined
          }
        />
        <output className="u-visually-hidden" aria-live="polite">
          {news}
        </output>

        {/* Her past weeks, under her Signal Picture: each week in review, and any check-in she
            hasn't had, so they don't go when their day on Home has passed. */}
        {pastWeeks.length ? <PastWeeks headingId="presence-past-weeks" labels={PW} weeks={pastWeeks} /> : null}
      </section>

      <section className="presence-col presence-col--who" aria-labelledby="presence-who">
        <div className="presence-col__head">
          <h3 className="presence-col__heading" id="presence-who">
            {L.who}
          </h3>
        </div>
        <FillFromFile
          status={fillStatus}
          files={(draftFiles ?? files).map((name) => ({ name, href: libraryHref(name) }))}
          readFrom={filesPhrase(fill.reading ? fill.read : files)}
          onChoose={(name) => (draftFiles ? setDraftFiles((d) => (d && !d.includes(name) ? [...d, name] : d)) : addFirst(name))}
          onUpdate={() => setDraftFiles([...files])}
          onRemove={(name) => setDraftFiles((d) => (d ?? files).filter((f) => f !== name))}
          onSave={saveFiles}
          onCancel={() => setDraftFiles(null)}
          labels={FILL_FROM_FILE}
        />
        {listBox("goals", P.goals.heading)}
        {listBox("success", P.success.heading)}
        {listBox("strengths", P.strengths.heading)}
        {listBox("impact", P.impact.heading)}
        {listBox("obstacles", P.obstacles.heading)}
      </section>

      <WeekReview open={reviewWeek !== null} onClose={() => setReviewWeek(null)} week={reviewWeek ?? undefined} />
      {checkInDay !== null ? <CheckInChat day={checkInDay} onClose={() => setCheckInDay(null)} /> : null}
    </div>
  );
}
