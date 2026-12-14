"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/form/Input";
import { ConfirmDialog } from "@/components/layout/ConfirmDialog";
import { Sheet } from "@/components/layout/Sheet";
import { DeletionDetail } from "@/components/profile/DeletionDetail";
import { SettingsGroup } from "@/components/profile/SettingsGroup";
import { SettingsRow } from "@/components/profile/SettingsRow";
import { Button } from "@/components/primitives/Button";
import { CloseButton } from "@/components/primitives/CloseButton";
import { BACKUP_COPY, BackupEmail, useBackupEmail } from "@/flows/execengine-mvp/backup-email";
import { saveRoleToday, useRoleToday } from "@/flows/execengine-mvp/north-star";
import { JoinOrg, leaveOrg, ORG_COPY } from "@/flows/execengine-mvp/org-membership";
import { EmailCode } from "@/flows/execengine-mvp/phone/profile/EmailCode";
import { dayDate, JOINED } from "@/flows/execengine-mvp/phone/home/home-days";
import { useHome } from "@/flows/execengine-mvp/store";
import { fullDate } from "@/lib/loop";
import { loopActions, useLoop } from "@/lib/loop-store";
import { conceptHref } from "@/lib/manifest";
import { MVP_ORG_NEVER, fullName } from "@/mock/account";
import { ACCESS_CODE, PROFILE_TAB_COPY as C } from "@/mock/desktop";
import { PROFILE_COPY as P } from "@/mock/profile";
import { StepActions } from "@/components/onboarding/StepActions";

/**
 * Profile, on the phone and the desktop alike, from the library's SettingsGroup and SettingsRow
 * (13 Dec: the two hand-built pages and their pointer card retired). Who she is lives on Presence,
 * so its row goes there. Each row that changes something opens it in a Sheet: her account, her
 * backup email, joining an organization; leaving, signing out and deleting ask first.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const LOGIN_HREF = conceptHref("execengine-mvp", "login");

/** A few fragments as one short line, the first letter of each capitalised. */
const sentence = (parts: readonly string[]) => parts.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}.`).join(" ");

type Open = "account" | "backup" | "join" | "delete" | null;
/** The group whose line says what just happened. */
type Group = "account" | "org" | "data";
const JOIN_ID = "mvp-profile-join";
const LEAVE_ID = "mvp-profile-leave";
/** A pop-up that edits something opens on its first field. */
const FIRST_FIELD = "input:not([type=hidden]), textarea";

/** Her name, email and title. */
function AccountForm({ onDone }: { onDone: (said: string) => void }) {
  const account = useLoop().account;
  const roleToday = useRoleToday();
  const [v, setV] = useState({ name: account.name ?? "", lastName: account.lastName ?? "", email: account.email, jobTitle: roleToday });
  const [errors, setErrors] = useState<{ name?: string; lastName?: string; email?: string }>({});
  // A changed email waits here until she enters the code sent to it.
  const [confirming, setConfirming] = useState("");
  const set = (key: keyof typeof v) => (event: { target: { value: string } }) => {
    setV((all) => ({ ...all, [key]: event.target.value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  if (confirming) return <EmailCode className="mvp-profile__form" email={confirming} current={account.email} onDone={onDone} />;
  return (
    <form
      className="mvp-profile__form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const next = {
          name: v.name.trim() ? undefined : P.account.firstNameMissing,
          lastName: v.lastName.trim() ? undefined : P.account.lastNameMissing,
          email: !v.email.trim() ? P.account.emailMissing : EMAIL.test(v.email.trim()) ? undefined : P.account.emailInvalid,
        };
        setErrors(next);
        if (next.name || next.lastName || next.email) return;
        const email = v.email.trim();
        loopActions.updateAccount({ name: v.name.trim(), lastName: v.lastName.trim() });
        // The same role Presence shows as hers today.
        saveRoleToday(v.jobTitle.trim());
        if (email !== account.email) return setConfirming(email);
        onDone(P.account.saved);
      }}
    >
      <Input label={P.account.firstNameLabel} value={v.name} error={errors.name} autoComplete="given-name" onChange={set("name")} />
      <Input label={P.account.lastNameLabel} value={v.lastName} error={errors.lastName} autoComplete="family-name" onChange={set("lastName")} />
      <Input label={P.account.emailLabel} type="email" value={v.email} error={errors.email} autoComplete="email" onChange={set("email")} />
      <Input label={P.account.titleLabel} hint={P.account.titleHint} value={v.jobTitle} autoComplete="organization-title" onChange={set("jobTitle")} />
      <StepActions className="lite-modal__actions" secondaryLabel={P.account.cancel} onSecondary={() => onDone("")} primaryLabel={P.account.save} primaryType="submit" />
    </form>
  );
}

export function MvpProfile({ headingId, onPresence, layout }: { headingId?: string; onPresence: () => void; layout: "phone" | "web" }) {
  const router = useRouter();
  const loop = useLoop();
  const home = useHome();
  const account = loop.account;
  const roleToday = useRoleToday();
  const backup = useBackupEmail();
  const [open, setOpen] = useState<Open>(null);
  const [said, setSaidState] = useState<{ text: string; group: Group }>({ text: "", group: "account" });
  const setSaid = (text: string, group: Group = "account") => setSaidState({ text, group });
  const [downloading, setDownloading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [ended, setEnded] = useState<"deleted" | "signed-out" | null>(null);
  const endHeading = useRef<HTMLHeadingElement>(null);
  // Focus goes back to the row that opened a Sheet.
  const opener = useRef<HTMLElement | null>(null);
  const show = (what: Open) => {
    opener.current = document.activeElement as HTMLElement | null;
    setSaid("");
    setOpen(what);
  };
  const close = (message = "", group: Group = "account") => {
    setOpen(null);
    if (message) setSaid(message, group);
  };
  useEffect(() => {
    if (ended) endHeading.current?.focus();
  }, [ended]);

  function download() {
    if (downloading) return;
    setDownloading(true);
    setSaid(C.data.downloadStarted(account.email), "data");
    setTimeout(() => setDownloading(false), 2000);
  }

  const Heading = layout === "web" ? "h2" : "h1";
  const headingClass = layout === "web" ? "desk-panel__heading" : "ehome__greeting";
  const leadClass = layout === "web" ? "desk-section__text" : "ehome__on-tap";
  // Each group is a heading under the page's: one level down on the desktop, where the page's is h2.
  const groupLevel = layout === "web" ? 3 : 2;
  const line = (group: Group) => (
    <output className="mvp-profile__said" aria-live="polite">
      {said.group === group ? said.text : ""}
    </output>
  );

  if (ended) {
    const copy = ended === "deleted" ? P.delete : P.signOut;
    return (
      <div className={`mvp-profile mvp-profile--end${layout === "phone" ? " ehome" : ""}`}>
        <Heading className={headingClass} id={headingId} ref={endHeading} tabIndex={-1}>
          {copy.doneHeading}
        </Heading>
        <p className={leadClass}>{copy.doneBody}</p>
        <Button variant={ended === "deleted" ? "secondary" : "primary"} onClick={() => (ended === "deleted" ? setEnded(null) : router.push(LOGIN_HREF))}>
          {ended === "deleted" ? P.delete.reset : P.signOut.back}
        </Button>
      </div>
    );
  }

  // Where focus goes when the row that opened a Sheet has been replaced: joining swaps Join for Leave.
  const fallback = (what: Exclude<Open, null>) => () =>
    opener.current?.isConnected ? opener.current : what === "join" ? document.getElementById(LEAVE_ID) : null;
  const sheet = (what: Exclude<Open, null>, title: string, body: ReactNode) => (
    <Sheet open={open === what} onClose={() => close()} label={title} size="modal" initialFocus={FIRST_FIELD} returnFocusTo={fallback(what)}>
      <CloseButton className="lite-modal__close" label={P.account.cancel} onClick={() => close()} />
      <h2 className="lite-modal__title">{title}</h2>
      {body}
    </Sheet>
  );

  return (
    <div className={`mvp-profile mvp-profile--${layout}${layout === "phone" ? " ehome" : ""}`}>
      <header className={layout === "phone" ? "mvp-profile__head ehome__head" : "mvp-profile__head"}>
        <Heading className={headingClass} id={headingId}>
          {P.title}
        </Heading>
        <p className={leadClass}>{C.lead}</p>
      </header>

      <SettingsGroup headingLevel={groupLevel} label={C.pointer.label}>
        <SettingsRow label={C.pointer.heading} description={C.pointer.body} onOpen={onPresence} />
      </SettingsGroup>

      <div className="mvp-profile__group">
      <SettingsGroup headingLevel={groupLevel} label={C.account.heading}>
        <SettingsRow kind="static" label={C.account.name} value={fullName(account) || P.noName} />
        <SettingsRow kind="static" label={C.account.email} value={account.email} />
        <SettingsRow
          label={BACKUP_COPY.label}
          description={BACKUP_COPY.why}
          value={backup || BACKUP_COPY.none}
          name={backup ? BACKUP_COPY.changeName : BACKUP_COPY.addName}
          onOpen={() => show("backup")}
        />
        <SettingsRow kind="static" label={C.account.title} value={roleToday || C.account.noTitle} />
        <SettingsRow label={C.account.editName} onOpen={() => show("account")} />
      </SettingsGroup>
      {line("account")}
      </div>

      <div className="mvp-profile__group">
      <SettingsGroup headingLevel={groupLevel} label={C.org.heading}>
        {account.org ? (
          <>
            <SettingsRow kind="static" label={C.org.membership} description={C.org.joined(fullDate(account.org.code ? account.org.joinedOn : JOINED))} value={account.org.name} />
            <SettingsRow
              kind="static"
              label={C.accessCode.label}
              description={account.org.code ? C.accessCode.fromJoined : C.accessCode.from}
              value={C.accessCode.masked(account.org.code ?? ACCESS_CODE.last4)}
              valueLabel={C.accessCode.last4Name(account.org.code ?? ACCESS_CODE.last4)}
            />
            <SettingsRow kind="static" label={C.org.sees} description={sentence(account.org.sees)} value="" />
            <SettingsRow kind="static" label={C.org.private} description={sentence(MVP_ORG_NEVER)} value="" />
            <SettingsRow
              id={LEAVE_ID}
              label={ORG_COPY.leaveLabel}
              description={ORG_COPY.leaveBody}
              name={ORG_COPY.leaveName(account.org.name)}
              onOpen={() => setLeaving(true)}
            />
          </>
        ) : (
          <SettingsRow id={JOIN_ID} label={ORG_COPY.join} description={P.organization.noneLead} value={P.rows.noOrganization} onOpen={() => show("join")} />
        )}
      </SettingsGroup>
      {line("org")}
      </div>

      <div className="mvp-profile__group">
      <SettingsGroup headingLevel={groupLevel} label={C.data.heading}>
        <SettingsRow
          kind="action"
          label={C.data.download}
          description={C.data.downloadBody}
          value={downloading ? C.data.downloadWorking : C.data.downloadButton}
          busy={downloading}
          onAction={download}
        />
        <SettingsRow label={P.rows.signOut} description={C.data.signOutBody} onOpen={() => setSigningOut(true)} />
      </SettingsGroup>
      {line("data")}
      </div>
      {/* The one thing here that can't be undone: the library's red button, under her data. */}
      <Button variant="danger" size="sm" className="mvp-profile__delete" aria-label={P.delete.heading} onClick={() => show("delete")}>
        {P.rows.delete}
      </Button>

      {sheet("account", C.account.editName, <AccountForm onDone={(message) => close(message)} />)}
      {sheet(
        "backup",
        backup ? BACKUP_COPY.changeName : BACKUP_COPY.addName,
        <BackupEmail
          main={account.email}
          formClassName="mvp-profile__form"
          mutedClassName="field__hint"
          lineClassName=""
          saidClassName="field__hint"
          onSaid={(text) => setSaid(text)}
          onClose={() => close()}
        />,
      )}
      {sheet(
        "join",
        ORG_COPY.join,
        <JoinOrg
          className="mvp-profile__form"
          today={dayDate(home.day)}
          onJoined={(name) => close(ORG_COPY.joined(name), "org")}
          onCancel={() => close()}
        />,
      )}

      <ConfirmDialog
        open={signingOut}
        heading={P.signOut.heading}
        body={P.signOut.body(account.email)}
        confirm={P.signOut.confirm}
        cancel={P.signOut.stay}
        onConfirm={() => {
          setSigningOut(false);
          setEnded("signed-out");
        }}
        onCancel={() => setSigningOut(false)}
      />
      <ConfirmDialog
        open={leaving && Boolean(account.org)}
        tone="danger"
        heading={ORG_COPY.leaveHeading(account.org?.name ?? "")}
        body={ORG_COPY.leaveAsk(account.org?.name ?? "")}
        confirm={ORG_COPY.leaveConfirm}
        cancel={ORG_COPY.stay}
        onConfirm={() => {
          const name = account.org?.name ?? "";
          setLeaving(false);
          leaveOrg();
          setSaid(ORG_COPY.left(name), "org");
          // Leave has gone; Join takes its place and focus.
          window.setTimeout(() => document.getElementById(JOIN_ID)?.focus(), 0);
        }}
        onCancel={() => setLeaving(false)}
      />
      <Sheet open={open === "delete"} onClose={() => close()} label={P.delete.heading} returnFocusTo={() => opener.current}>
        <DeletionDetail
          email={account.email}
          drafts={loop.records.length + home.drafts.length}
          headingId="mvp-profile-delete-heading"
          onClose={() => close()}
          onKeep={() => close()}
          onExport={download}
          downloading={downloading}
          onDelete={() => {
            setOpen(null);
            setEnded("deleted");
          }}
        />
      </Sheet>
    </div>
  );
}
