"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Input } from "@/components/form/Input";
import { Switch } from "@/components/form/Switch";
import { Sheet } from "@/components/layout/Sheet";
import { ConfirmDialog } from "@/components/layout/ConfirmDialog";
import { NOTIFY_TOPICS } from "@/components/profile/NotificationsDetail";
import { DeletionDetail } from "@/components/profile/DeletionDetail";
import { Button } from "@/components/primitives/Button";
import { EmailCode } from "@/flows/execengine-mvp/phone/profile/EmailCode";
import { Icon } from "@/components/primitives/Icon";
import { fullDate } from "@/lib/loop";
import { loopActions, useLoop } from "@/lib/loop-store";
import { MVP_DELETE_BODY, MVP_FOLLOW_UPS, MVP_ORG_NEVER, fullName } from "@/mock/account";
import { ACCESS_CODE, ERIC_TABS, PROFILE_TAB_COPY as C } from "@/mock/eric";
import { PROFILE_COPY as P } from "@/mock/profile";
import { conceptHref } from "@/lib/manifest";
import { useDayBar } from "@/flows/execengine-mvp/phone/home/day-bar";
import { useHome } from "@/flows/execengine-mvp/store";
import { JoinOrg, leaveOrg, ORG_COPY } from "@/flows/execengine-mvp/org-membership";
import { saveRoleToday, useRoleToday } from "@/flows/execengine-mvp/north-star";
import { dayDate, JOINED } from "@/flows/execengine-mvp/phone/home/home-days";
import { sectionHref } from "@/flows/execengine-mvp/sections";

/**
 * Profile on the phone, the same as on the desktop in one column. Who she is lives on
 * Presence, so one card points there. Then her account (edited in place; her title is the same
 * "today" Presence shows), email, her organization with its access code, and her data: download,
 * sign out, and delete, which asks first. Her resume and LinkedIn live in the Library only.
 */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A few fragments as one short line, the first letter of each capitalised. */
const sentence = (parts: readonly string[]) => parts.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}.`).join(" ");

/** A row: its label over its value, with its action at the right. */
function Row({ label, children, end, tone }: { label: string; children: ReactNode; end?: ReactNode; tone?: "danger" }) {
  return (
    <div className="eprof__row">
      <div className="eprof__text">
        <span className={tone ? "eprof__key eprof__key--danger" : "eprof__key"}>{label}</span>
        <div className="eprof__value">{children}</div>
      </div>
      {end ? <div className="eprof__end">{end}</div> : null}
    </div>
  );
}

function Group({ id, heading, children, after, end }: { id: string; heading: string; children: ReactNode; after?: ReactNode; end?: ReactNode }) {
  return (
    <section className="eprof__group" aria-labelledby={id}>
      <div className="eprof__group-head">
        <h2 className="eprof__heading" id={id}>
          {heading}
        </h2>
        {end}
      </div>
      <div className="eprof__list">{children}</div>
      {after}
    </section>
  );
}

/** Her name, email and title, edited where they sit. */
function AccountForm({ roleToday, onDone }: { roleToday: string; onDone: (said: string) => void }) {
  const account = useLoop().account;
  const [v, setV] = useState({ name: account.name ?? "", lastName: account.lastName ?? "", email: account.email, jobTitle: roleToday });
  const [errors, setErrors] = useState<{ name?: string; lastName?: string; email?: string }>({});
  // A changed email waits here until she enters the code sent to it.
  const [confirming, setConfirming] = useState("");
  const form = useRef<HTMLFormElement>(null);
  // Edit opens the fields in place, with focus on the first.
  useEffect(() => form.current?.querySelector("input")?.focus(), []);
  const set = (key: keyof typeof v) => (event: { target: { value: string } }) => {
    setV((all) => ({ ...all, [key]: event.target.value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };
  if (confirming) return <EmailCode className="eprof__form" email={confirming} current={account.email} onDone={onDone} />;
  return (
    <form
      ref={form}
      className="eprof__form"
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
        if (email !== account.email) {
          setConfirming(email);
          return;
        }
        onDone(P.account.saved);
      }}
    >
      <Input label={P.account.firstNameLabel} value={v.name} error={errors.name} autoComplete="given-name" onChange={set("name")} />
      <Input label={P.account.lastNameLabel} value={v.lastName} error={errors.lastName} autoComplete="family-name" onChange={set("lastName")} />
      <Input label={P.account.emailLabel} type="email" value={v.email} error={errors.email} autoComplete="email" onChange={set("email")} />
      <Input label={P.account.titleLabel} hint={P.account.titleHint} value={v.jobTitle} autoComplete="organization-title" onChange={set("jobTitle")} />
      <div className="eprof__actions">
        <Button type="submit">{P.account.save}</Button>
        <Button variant="secondary" onClick={() => onDone("")}>
          {P.account.cancel}
        </Button>
      </div>
    </form>
  );
}

/** Sign back in, after signing out: the MVP's Login. */
const LOGIN_HREF = conceptHref("execengine-mvp", "login");

export function Profile() {
  const router = useRouter();
  useDayBar();
  const loop = useLoop();
  const home = useHome();
  const account = loop.account;
  const roleToday = useRoleToday();
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState("");
  const [emailSaved, setEmailSaved] = useState("");
  const [dataSaid, setDataSaid] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  // Her organization: joining with a code, or leaving after she says so.
  const [leaving, setLeaving] = useState(false);
  const [orgSaid, setOrgSaid] = useState("");
  const [ended, setEnded] = useState<"deleted" | "signed-out" | null>(null);
  const editButton = useRef<HTMLButtonElement>(null);
  // When the fields close, focus goes back to Edit, once it is on the page again.
  const [closed, setClosed] = useState(0);
  useEffect(() => {
    if (closed) editButton.current?.focus();
  }, [closed]);
  const endHeading = useRef<HTMLHeadingElement>(null);
  const plan = MVP_FOLLOW_UPS;
  const on = NOTIFY_TOPICS.plan.every((topic) => account.notify[topic]);

  function download() {
    setDownloading(true);
    setDataSaid(C.data.downloadStarted(account.email));
    setTimeout(() => setDownloading(false), 2000);
  }

  function end(how: "deleted" | "signed-out") {
    setDeleting(false);
    setEnded(how);
    requestAnimationFrame(() => endHeading.current?.focus());
  }

  if (ended) {
    const copy = ended === "deleted" ? P.delete : P.signOut;
    return (
      <div className="ehome eprof eprof--end">
        <h1 className="ehome__greeting" ref={endHeading} tabIndex={-1}>
          {copy.doneHeading}
        </h1>
        <p className="ehome__on-tap">{copy.doneBody}</p>
        <Button variant={ended === "deleted" ? "secondary" : "primary"} onClick={() => (ended === "deleted" ? setEnded(null) : router.push(LOGIN_HREF))}>
          {ended === "deleted" ? P.delete.reset : P.signOut.back}
        </Button>
      </div>
    );
  }

  return (
    <div className="ehome eprof eprof--mvp">
      <header className="ehome__head">
        <h1 className="ehome__greeting">{P.title}</h1>
        <p className="ehome__on-tap">{C.lead}</p>
      </header>

      <div className="eprof__pointer">
        <span className="eprof__disc" aria-hidden="true">
          <Icon name={ERIC_TABS[0].icon} size={20} />
        </span>
        <div className="eprof__pointer-text">
          <b>{C.pointer.heading}</b>
          <span className="eprof__muted">{C.pointer.body}</span>
        </div>
        <Link className="btn btn--secondary btn--sm eprof__pointer-go" href={sectionHref("presence")}>
          {C.pointer.go}
        </Link>
      </div>

      <Group
        id="eprof-account"
        heading={C.account.heading}
        end={
          editing ? null : (
            <button
              type="button"
              className="link link--standalone"
              ref={editButton}
              onClick={() => {
                setSaved("");
                setEditing(true);
              }}
            >
              {P.account.edit}
              <span className="u-visually-hidden"> your account</span>
            </button>
          )
        }
        after={<output className="eprof__said">{saved}</output>}
      >
        {editing ? (
          <AccountForm
            roleToday={roleToday}
            onDone={(said) => {
              setEditing(false);
              setSaved(said);
              setClosed((n) => n + 1);
            }}
          />
        ) : (
          <>
            <Row label={C.account.name}>{fullName(account) || P.noName}</Row>
            <Row label={C.account.email}>{account.email}</Row>
            <Row label={C.account.title}>{roleToday || <span className="eprof__muted">{C.account.noTitle}</span>}</Row>
          </>
        )}
      </Group>

      <Group id="eprof-email" heading={C.email.heading} after={<output className="eprof__said">{emailSaved || P.notifications.lead}</output>}>
        <Row
          label={plan.label}
          end={
            <Switch
              checked={on}
              label={plan.label}
              onChange={(next) => {
                const notify = { ...account.notify };
                for (const topic of NOTIFY_TOPICS.plan) notify[topic] = next;
                loopActions.updateAccount({ notify });
                setEmailSaved(next ? P.notifications.savedOn(plan.label) : P.notifications.savedOff(plan.label));
              }}
            />
          }
        >
          <span className="eprof__muted">{plan.hint}</span>
        </Row>
      </Group>

      <Group id="eprof-org" heading={C.org.heading} after={<output className="eprof__said">{orgSaid}</output>}>
        {account.org ? (
          <>
            <Row label={C.org.membership}>
              {account.org.name}
              <span className="eprof__muted eprof__line">{C.org.joined(fullDate(account.org.code ? account.org.joinedOn : JOINED))}</span>
            </Row>
            <Row label={C.accessCode.label}>
              <span className="eprof__code" aria-hidden="true">
                {C.accessCode.masked(account.org.code ?? ACCESS_CODE.last4)}
              </span>
              <span className="u-visually-hidden">{C.accessCode.last4Name(account.org.code ?? ACCESS_CODE.last4)}</span>
              <span className="eprof__muted eprof__line">{account.org.code ? C.accessCode.fromJoined : C.accessCode.from}</span>
            </Row>
            <Row label={C.org.sees}>
              <span className="eprof__muted">{sentence(account.org.sees)}</span>
            </Row>
            <Row label={C.org.private}>
              <span className="eprof__muted">{sentence(MVP_ORG_NEVER)}</span>
            </Row>
            <Row
              label={ORG_COPY.leaveLabel}
              end={
                <Button variant="secondary" size="sm" aria-label={ORG_COPY.leaveName(account.org.name)} onClick={() => setLeaving(true)}>
                  {ORG_COPY.leave}
                </Button>
              }
            >
              <span className="eprof__muted">{ORG_COPY.leaveBody}</span>
            </Row>
          </>
        ) : (
          <Row label={C.org.membership}>
            {P.rows.noOrganization}
            <span className="eprof__muted eprof__line">{P.organization.noneLead}</span>
            <JoinOrg className="eprof__join" today={dayDate(home.day)} onJoined={(name) => {
                setOrgSaid(ORG_COPY.joined(name));
                // The form is gone: focus goes to Leave, the group's one button now.
                window.setTimeout(() => document.querySelector<HTMLElement>(`[aria-label="${ORG_COPY.leaveName(name)}"]`)?.focus(), 50);
              }} />
          </Row>
        )}
      </Group>

      <Group id="eprof-data" heading={C.data.heading} after={<output className="eprof__said">{dataSaid}</output>}>
        <Row
          label={C.data.download}
          end={
            <Button variant="secondary" size="sm" onClick={download} disabled={downloading}>
              <Icon name="download" size={16} />
              {downloading ? C.data.downloadWorking : C.data.downloadButton}
            </Button>
          }
        >
          <span className="eprof__muted">{C.data.downloadBody}</span>
        </Row>
        <Row
          label={P.rows.signOut}
          end={
            <Button variant="secondary" size="sm" onClick={() => setSigningOut(true)}>
              {P.rows.signOut}
            </Button>
          }
        >
          <span className="eprof__muted">{C.data.signOutBody}</span>
        </Row>
        <Row
          label={P.rows.delete}
          tone="danger"
          end={
            <Button variant="secondary" size="sm" className="eprof__danger" onClick={() => setDeleting(true)}>
              {C.data.deleteButton}
              <span className="u-visually-hidden"> your account</span>
            </Button>
          }
        >
          <span className="eprof__muted">{MVP_DELETE_BODY}</span>
        </Row>
      </Group>

      <ConfirmDialog
        open={signingOut}
        heading={P.signOut.heading}
        body={P.signOut.body(account.email)}
        confirm={P.signOut.confirm}
        cancel={P.signOut.stay}
        onConfirm={() => {
          setSigningOut(false);
          end("signed-out");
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
          setOrgSaid(ORG_COPY.left(name));
          // Leave is gone: focus goes to Join an organization, which takes its place.
          window.setTimeout(() => document.querySelector<HTMLElement>(".eprof__join button")?.focus(), 50);
        }}
        onCancel={() => setLeaving(false)}
      />
      <Sheet open={deleting} onClose={() => setDeleting(false)} label={P.delete.heading}>
        <DeletionDetail
          email={account.email}
          drafts={loop.records.length + home.drafts.length}
          headingId="eprof-delete-heading"
          onClose={() => setDeleting(false)}
          onKeep={() => setDeleting(false)}
          onExport={download}
          downloading={downloading}
          onDelete={() => end("deleted")}
        />
      </Sheet>
    </div>
  );
}
