"use client";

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
import { saveRoleToday, useRoleToday } from "@/flows/execengine-mvp/north-star";
import { dayDate, JOINED } from "@/flows/execengine-mvp/phone/home/home-days";
import { useHome } from "@/flows/execengine-mvp/store";
import { JoinOrg, leaveOrg, ORG_COPY } from "@/flows/execengine-mvp/org-membership";
import { fullDate } from "@/lib/loop";
import { loopActions, useLoop } from "@/lib/loop-store";
import { MVP_DELETE_BODY, MVP_FOLLOW_UPS, MVP_ORG_NEVER, fullName } from "@/mock/account";
import { ACCESS_CODE, ERIC_TABS, PROFILE_TAB_COPY as C } from "@/mock/eric";
import { PROFILE_COPY as P } from "@/mock/profile";
import { conceptHref } from "@/lib/manifest";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** A few fragments as one short line, the first letter of each capitalised. */
const sentence = (parts: readonly string[]) => parts.map((part) => `${part.charAt(0).toUpperCase()}${part.slice(1)}.`).join(" ");

function Row({ label, children, end, tone }: { label: string; children: ReactNode; end?: ReactNode; tone?: "danger" }) {
  return (
    <div className="settings-list__row">
      <span className={tone ? "settings-list__key settings-list__key--danger" : "settings-list__key"}>{label}</span>
      <div className="settings-list__value">{children}</div>
      <div className="settings-list__end">{end}</div>
    </div>
  );
}

function Group({ id, heading, children, after, end }: { id: string; heading: string; children: ReactNode; after?: ReactNode; end?: ReactNode }) {
  return (
    <section className="settings-list__group" aria-labelledby={id}>
      <div className="settings-list__group-head">
        <h3 className="settings-list__heading" id={id}>
          {heading}
        </h3>
        {end}
      </div>
      <div className="settings-list">{children}</div>
      {after}
    </section>
  );
}

/** Her name, email and title, edited where they sit. */
function AccountForm({ onDone }: { onDone: (said: string) => void }) {
  const account = useLoop().account;
  const roleToday = useRoleToday();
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
      className="settings-list__form"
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
        // The same title Presence shows as her role today.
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
      <div className="settings-list__wide">
        <Input label={P.account.emailLabel} type="email" value={v.email} error={errors.email} autoComplete="email" onChange={set("email")} />
      </div>
      <div className="settings-list__wide">
        <Input label={P.account.titleLabel} hint={P.account.titleHint} value={v.jobTitle} autoComplete="organization-title" onChange={set("jobTitle")} />
      </div>
      <div className="settings-list__wide settings-list__actions">
        <Button type="submit">{P.account.save}</Button>
        <Button variant="secondary" onClick={() => onDone("")}>
          {P.account.cancel}
        </Button>
      </div>
    </form>
  );
}

/**
 * Profile as a settings list (option A). Who she is lives on Presence, where
 * each box has Edit, so here one line points there. Below, four groups of rows, label,
 * value and action: her account (edited in place), email, her organization with its access code,
 * and her data (download, sign out, delete, which asks first).
 */
/** Sign back in, after signing out: the MVP's Login. */
const LOGIN_HREF = conceptHref("execengine-mvp", "login");

export function ProfileTab({ headingId, onPresence }: { headingId: string; onPresence: () => void }) {
  const router = useRouter();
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
      <div className="settings-end">
        <h2 className="eric-panel__heading" id={headingId} ref={endHeading} tabIndex={-1}>
          {copy.doneHeading}
        </h2>
        <p className="eric-section__text">{copy.doneBody}</p>
        <Button variant={ended === "deleted" ? "secondary" : "primary"} onClick={() => (ended === "deleted" ? setEnded(null) : router.push(LOGIN_HREF))}>
          {ended === "deleted" ? P.delete.reset : P.signOut.back}
        </Button>
      </div>
    );
  }

  return (
    <div className="eric-profile eric-profile--mvp">
      <div className="eric-profile__head">
        <h2 className="eric-panel__heading" id={headingId}>
          {P.title}
        </h2>
        <p className="eric-section__text">{C.lead}</p>
      </div>

      <div className="eric-profile__col">
        <div className="settings-pointer">
          <span className="settings-pointer__disc" aria-hidden="true">
            <Icon name={ERIC_TABS[0].icon} size={20} />
          </span>
          <div className="settings-pointer__text">
            <b>{C.pointer.heading}</b>
            <p className="eric-section__text">{C.pointer.body}</p>
          </div>
          <Button variant="secondary" size="sm" onClick={onPresence}>
            {C.pointer.go}
          </Button>
        </div>

        <Group
          id="settings-account"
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
          after={
            <output className="settings-list__said">
              {saved}
            </output>
          }
        >
          {editing ? (
            <AccountForm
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
              <Row label={C.account.title}>{roleToday || <span className="settings-list__muted">{C.account.noTitle}</span>}</Row>
            </>
          )}
        </Group>

        <Group
          id="settings-email"
          heading={C.email.heading}
          after={
            <output className="settings-list__said">
              {emailSaved || P.notifications.lead}
            </output>
          }
        >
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
            <span className="settings-list__muted">{plan.hint}</span>
          </Row>
        </Group>

        <Group id="settings-org" heading={C.org.heading} after={<output className="settings-list__said">{orgSaid}</output>}>
          {account.org ? (
            <>
              <Row label={C.org.membership}>
                {account.org.name}
                <span className="settings-list__muted settings-list__line">{C.org.joined(fullDate(account.org.code ? account.org.joinedOn : JOINED))}</span>
              </Row>
              <Row label={C.accessCode.label}>
                <span className="settings-list__code" aria-hidden="true">
                  {C.accessCode.masked(account.org.code ?? ACCESS_CODE.last4)}
                </span>
                <span className="u-visually-hidden">{C.accessCode.last4Name(account.org.code ?? ACCESS_CODE.last4)}</span>
                <span className="settings-list__muted settings-list__line">{account.org.code ? C.accessCode.fromJoined : C.accessCode.from}</span>
              </Row>
              <Row label={C.org.sees}>
                <span className="settings-list__muted">{sentence(account.org.sees)}</span>
              </Row>
              <Row label={C.org.private}>
                <span className="settings-list__muted">{sentence(MVP_ORG_NEVER)}</span>
              </Row>
              <Row
                label={ORG_COPY.leaveLabel}
                end={
                  <Button variant="secondary" size="sm" aria-label={ORG_COPY.leaveName(account.org.name)} onClick={() => setLeaving(true)}>
                    {ORG_COPY.leave}
                  </Button>
                }
              >
                <span className="settings-list__muted">{ORG_COPY.leaveBody}</span>
              </Row>
            </>
          ) : (
            <Row label={C.org.membership}>
              {P.rows.noOrganization}
              <span className="settings-list__muted settings-list__line">{P.organization.noneLead}</span>
              <JoinOrg className="settings-list__join" today={dayDate(home.day)} onJoined={(name) => {
                setOrgSaid(ORG_COPY.joined(name));
                // The form is gone: focus goes to Leave, the group's one button now.
                window.setTimeout(() => document.querySelector<HTMLElement>(`[aria-label="${ORG_COPY.leaveName(name)}"]`)?.focus(), 50);
              }} />
            </Row>
          )}
        </Group>

        <Group
          id="settings-data"
          heading={C.data.heading}
          after={
            <output className="settings-list__said">
              {dataSaid}
            </output>
          }
        >
          <Row
            label={C.data.download}
            end={
              <Button variant="secondary" size="sm" onClick={download} disabled={downloading}>
                <Icon name="download" size={16} />
                {downloading ? C.data.downloadWorking : C.data.downloadButton}
              </Button>
            }
          >
            <span className="settings-list__muted">{C.data.downloadBody}</span>
          </Row>
          <Row
            label={P.rows.signOut}
            end={
              <Button variant="secondary" size="sm" onClick={() => setSigningOut(true)}>
                {P.rows.signOut}
              </Button>
            }
          >
            <span className="settings-list__muted">{C.data.signOutBody}</span>
          </Row>
          <Row
            label={P.rows.delete}
            tone="danger"
            end={
              <Button variant="secondary" size="sm" className="settings-list__danger" onClick={() => setDeleting(true)}>
                {C.data.deleteButton}
                <span className="u-visually-hidden"> your account</span>
              </Button>
            }
          >
            <span className="settings-list__muted">{MVP_DELETE_BODY}</span>
          </Row>
        </Group>
      </div>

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
          window.setTimeout(() => document.querySelector<HTMLElement>(".settings-list__join button")?.focus(), 50);
        }}
        onCancel={() => setLeaving(false)}
      />
      <Sheet open={deleting} onClose={() => setDeleting(false)} label={P.delete.heading}>
        <DeletionDetail
          email={account.email}
          drafts={loop.records.length + home.drafts.length}
          headingId="settings-delete-heading"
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
