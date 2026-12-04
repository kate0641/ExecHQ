"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Sheet } from "@/components/layout/Sheet";
import { LibraryTabs } from "@/components/playbook/LibraryTabs";
import { rank } from "@/components/playbook/LibrarySearch/LibrarySearch";
import { TOOL_ICONS } from "@/components/playbook/ToolPicker/ToolPicker";
import { Button } from "@/components/primitives/Button";
import { Icon, type IconName } from "@/components/primitives/Icon";
import { touchedTag, type LibraryItem } from "@/lib/library";
import { statusLabel } from "@/lib/loop";
import { useLoop } from "@/lib/loop-store";
import { briefDraft, draftText, firstDraft, pitchDraft, positioningDraft } from "@/lib/playbook-draft";
import { usePlaybook } from "@/lib/playbook-store";
import { publisherName, TODAYS_READS } from "@/mock/briefing";
import { INSIGHTS_COPY, LIBRARY_DRAFTS, LIBRARY_PANE_COPY as C, OPPORTUNITIES } from "@/mock/eric";
import type { ArtifactKind } from "@/mock/loop";
import { LIBRARY_COPY, SEED_INPUTS, TOOL_ORDER, type DraftSection } from "@/mock/playbook";
import { AddOwn, type OwnItem } from "./AddOwn";
import type { WrittenItem } from "./written";

const ALL = "all";
const SAVED = "saved";
const OWN = "own";
const A = C.add;
const TABS = "eric-library";
const NAMES = LIBRARY_COPY.folders.names;

/** One row in the list: something she made, saved in Insights, or added herself. */
type Row =
  | { id: string; made: LibraryItem }
  | { id: string; own: OwnItem }
  | { id: string; written: WrittenItem }
  | { id: string; saved: { title: string; lead: string; from: string; body: string; icon: IconName } };

/** A sample she made before today: written out in full where it has been, else as its builder writes it. */
function seedSections(id: string, kind: ArtifactKind, v: Record<string, string>): readonly DraftSection[] {
  if (LIBRARY_DRAFTS[id]) return LIBRARY_DRAFTS[id];
  if (kind === "pitch") return pitchDraft(v);
  if (kind === "situation-brief") return briefDraft(v);
  if (kind === "positioning") return positioningDraft(v, "");
  return firstDraft({ format: v.format, topic: v.topic, pov: v.pov, example: v.example, audience: v.audience });
}

function Section({ section, edit }: { section: DraftSection; edit?: string }) {
  const whole = section.segments.every((s) => "text" in s);
  const body = edit ? (
    <p>{edit}</p>
  ) : whole && !section.list ? (
    // A written-out section: one paragraph per blank line.
    section.segments
      .map((s) => ("text" in s ? s.text : ""))
      .join("")
      .split("\n\n")
      .map((para, i) => <p key={i}>{para}</p>)
  ) : section.list ? (
    <ul>
      {section.segments.map((s, i) => (
        <li key={i}>{"question" in s ? <span className="reading-pane__ask">{C.question(s.question)}</span> : s.text}</li>
      ))}
    </ul>
  ) : (
    <p>
      {section.segments.map((s, i) =>
        "question" in s ? (
          <span key={i} className="reading-pane__ask">
            {C.question(s.question)}{" "}
          </span>
        ) : (
          s.text
        )
      )}
    </p>
  );
  return (
    <>
      {section.heading ? <h4 className="reading-pane__section">{section.heading}</h4> : null}
      {body}
    </>
  );
}

/**
 * Content Library as a reading pane (Eric 2 Dec; option C, Kate 2 Dec). Everything she has made, what
 * she saved in Insights and what she added herself (a file or a link, with tags and a note: Add your
 * own, Kate 3 Dec) in one list at the left, newest first, with search and a tab a kind.
 * The one she chooses reads in full at the right, like mail: who it is for, where it stands, its
 * next step (on its own page, where the Loop records it), and Copy text.
 */
export function LibraryTab({
  headingId,
  items,
  initialKind,
  artifactHref,
  saved,
  own,
  written = [],
  onAdd,
  onRemove,
  onMake,
  onOpenInsights,
}: {
  headingId: string;
  items: readonly LibraryItem[];
  /** A folder named in the address opens on its kind. */
  initialKind?: ArtifactKind;
  artifactHref: (id: string) => string;
  saved: readonly string[];
  /** What she added herself, kept by the page so it lasts across tabs. */
  own: readonly OwnItem[];
  /** What she wrote in the Growth Advisor and saved, newest first. */
  written?: readonly WrittenItem[];
  onAdd: (item: OwnItem) => void;
  onRemove: (id: string) => void;
  onMake: () => void;
  onOpenInsights: () => void;
}) {
  const loop = useLoop();
  const playbook = usePlaybook();
  const [kind, setKind] = useState<string>(initialKind ?? ALL);
  const [query, setQuery] = useState("");
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [copied, setCopied] = useState("");
  const [adding, setAdding] = useState(false);
  const [said, setSaid] = useState("");
  const paneHeading = useRef<HTMLHeadingElement>(null);

  const made: Row[] = [...items].sort((a, b) => (a.lastOn < b.lastOn ? 1 : a.lastOn > b.lastOn ? -1 : 0)).map((made) => ({ id: made.record.id, made }));
  const keptRows: Row[] = saved.flatMap((id): Row[] => {
    const read = TODAYS_READS.find((r) => r.id === id);
    if (read)
      return [{ id, saved: { title: read.title, lead: read.reason, from: publisherName(read.publisherId), body: read.standfirst, icon: "book" } }];
    const opp = OPPORTUNITIES.find((o) => o.id === id);
    if (opp)
      return [{ id, saved: { title: opp.name, lead: opp.why, from: INSIGHTS_COPY.opportunities.kinds[opp.kind], body: opp.description, icon: opp.kind === "event" ? "calendar" : opp.kind === "podcast" ? "mic" : "document" } }];
    return [];
  });
  const ownRows: Row[] = [...own].reverse().map((item) => ({ id: item.id, own: item }));
  // What she added or saved today comes first: it is the newest thing here.
  const writtenRows: Row[] = written.map((w) => ({ id: w.id, written: w }));
  const every = [...writtenRows, ...ownRows, ...keptRows, ...made];
  const kinds = TOOL_ORDER.filter((k) => items.some((i) => i.record.kind === k) || written.some((w) => w.kind === k));
  const inKind = every.filter(
    (r) =>
      kind === ALL ||
      (kind === SAVED
        ? "saved" in r
        : kind === OWN
          ? "own" in r
          : ("made" in r && r.made.record.kind === kind) || ("written" in r && r.written.kind === kind))
  );
  const q = query.trim().toLowerCase();
  const shown = q
    ? inKind
        .map((row, i) => {
          const title = "made" in row ? row.made.record.title : "own" in row ? row.own.title : "written" in row ? row.written.title : row.saved.title;
          const text =
            "made" in row
              ? `${row.made.preview} ${row.made.tool}`
              : "own" in row
                ? `${row.own.source} ${row.own.tags.join(" ")} ${row.own.note}`
                : "written" in row
                  ? row.written.paragraphs.join(" ")
                  : `${row.saved.lead} ${row.saved.body}`;
          return { row, i, r: rank({ id: row.id, title, detail: "", text, href: "" }, q) };
        })
        .filter((x) => x.r >= 0)
        .sort((a, b) => a.r - b.r || a.i - b.i)
        .map((x) => x.row)
    : inKind;
  const chosen = shown.find((r) => r.id === chosenId) ?? shown[0];

  const choose = (id: string) => {
    setChosenId(id);
    setCopied("");
    requestAnimationFrame(() => paneHeading.current?.focus());
  };

  // The full text: the draft as she left it, or the seed rebuilt from what she gave it.
  let sections: readonly DraftSection[] | null = null;
  let edits: Record<string, string> = {};
  let answers: Record<string, string> = {};
  if (chosen && "made" in chosen) {
    const draft = playbook.drafts[chosen.id];
    const version = draft?.versions.find((v) => v.n === draft.showing) ?? draft?.versions[draft.versions.length - 1];
    if (draft && version) {
      sections = version.sections;
      edits = draft.edits[version.n] ?? {};
      answers = draft.answers;
    } else if (LIBRARY_DRAFTS[chosen.id] || SEED_INPUTS[chosen.id]) {
      sections = seedSections(chosen.id, chosen.made.record.kind, SEED_INPUTS[chosen.id] ?? {});
    }
  }

  const copyText = async () => {
    if (!chosen) return;
    const text =
      "made" in chosen
        ? sections
          ? draftText(sections, edits, answers)
          : chosen.made.preview
        : "own" in chosen
          ? chosen.own.source
          : "written" in chosen
            ? [chosen.written.forLine, chosen.written.title, ...chosen.written.paragraphs].filter(Boolean).join("\n\n")
            : `${chosen.saved.title}\n\n${chosen.saved.body}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // A prototype: where the clipboard is refused, it still says what would happen.
    }
    setCopied(C.copied);
  };

  return (
    <div className="eric-library reading">
      <div className="reading__head">
        <div className="studio__head">
          <h2 className="eric-panel__heading" id={headingId}>
            {C.heading}
          </h2>
          <p className="eric-section__text">{C.lead(every.length)}</p>
        </div>
        <div className="reading__head-actions">
          <Button variant="secondary" onClick={() => setAdding(true)}>
            <Icon name="upload" size={16} />
            {A.button}
          </Button>
          <Button onClick={onMake}>
            <Icon name="plus" size={16} />
            {C.make}
          </Button>
        </div>
      </div>
      <output className="reading__said">{said}</output>

      {every.length === 0 ? (
        <p className="eric-section__text">{C.empty}</p>
      ) : (
        <div className="reading__grid">
          <div className="reading__side">
            <div className="library-search__field">
              <Icon name="search" size={20} className="library-search__icon" />
              <input
                type="search"
                aria-label={C.search}
                placeholder={C.search}
                autoComplete="off"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="field__control library-search__input"
              />
            </div>
            <p className={q ? "library__matches" : "u-visually-hidden"} aria-live="polite">
              {q ? (shown.length ? C.matches(shown.length) : C.noMatch(query.trim())) : ""}
            </p>
            <LibraryTabs
              tabs={[
                { id: ALL, label: LIBRARY_COPY.folders.all, count: every.length },
                ...kinds.map((k) => ({ id: k, label: NAMES[k], count: items.filter((i) => i.record.kind === k).length + written.filter((w) => w.kind === k).length })),
                ...(keptRows.length ? [{ id: SAVED, label: C.saved, count: keptRows.length }] : []),
                ...(ownRows.length ? [{ id: OWN, label: A.tab, count: ownRows.length }] : []),
              ]}
              value={kind}
              onChange={(id) => {
                setKind(id);
                setChosenId(null);
              }}
              label={C.show}
              idBase={TABS}
              className="reading__tabs"
            />
            <div role="tabpanel" id={`${TABS}-panel`} aria-labelledby={`${TABS}-tab-${kind}`}>
              {shown.length ? (
                <ul className="reading__list" aria-label={C.listLabel}>
                  {shown.map((row) => {
                    const isMade = "made" in row;
                    if ("own" in row)
                      return (
                        <li key={row.id}>
                          <button type="button" className="reading-row" aria-current={row.id === chosen?.id ? "true" : undefined} onClick={() => choose(row.id)}>
                            <span className="reading-row__top">
                              <span className="eric-signal__label">
                                {row.own.kind === "file" ? A.fileKind : A.linkKind} · {touchedTag(row.own.addedOn, loop.today)}
                              </span>
                              <span className="reading-pill reading-pill--own">{A.pill}</span>
                            </span>
                            <b className="reading-row__title">{row.own.title}</b>
                            <span className="reading-row__lead">{row.own.note || row.own.tags.join(" · ") || row.own.source}</span>
                          </button>
                        </li>
                      );
                    if ("written" in row)
                      return (
                        <li key={row.id}>
                          <button type="button" className="reading-row" aria-current={row.id === chosen?.id ? "true" : undefined} onClick={() => choose(row.id)}>
                            <span className="reading-row__top">
                              <span className="eric-signal__label">
                                {NAMES[row.written.kind]} · {touchedTag(row.written.savedOn, loop.today)}
                              </span>
                              <span className="reading-pill">{C.writtenStatus}</span>
                            </span>
                            <b className="reading-row__title">{row.written.title}</b>
                            <span className="reading-row__lead">{row.written.paragraphs[0]}</span>
                          </button>
                        </li>
                      );
                    const title = isMade ? row.made.record.title : row.saved.title;
                    return (
                      <li key={row.id}>
                        <button type="button" className="reading-row" aria-current={row.id === chosen?.id ? "true" : undefined} onClick={() => choose(row.id)}>
                          <span className="reading-row__top">
                            <span className="eric-signal__label">
                              {isMade ? `${NAMES[row.made.record.kind]} · ${touchedTag(row.made.lastOn, loop.today)}` : row.saved.from}
                            </span>
                            <span className={isMade ? "reading-pill" : "reading-pill reading-pill--saved"}>{isMade ? statusLabel(row.made.record) : C.saved}</span>
                          </span>
                          <b className="reading-row__title">{title}</b>
                          <span className="reading-row__lead">{isMade ? row.made.preview : row.saved.lead}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="eric-section__text reading__none">{C.noMatch(query.trim())}</p>
              )}
            </div>
          </div>

          <section className="reading-pane card" aria-labelledby="reading-pane-heading">
            {chosen ? (
              <>
                <div className="reading-pane__top">
                  <span className="reading-pane__disc" aria-hidden="true">
                    <Icon
                      name={
                        "made" in chosen
                          ? TOOL_ICONS[chosen.made.record.kind]
                          : "written" in chosen
                            ? TOOL_ICONS[chosen.written.kind]
                            : "own" in chosen
                              ? chosen.own.kind === "file"
                                ? "attach"
                                : "link"
                              : chosen.saved.icon
                      }
                      size={20}
                    />
                  </span>
                  <div>
                    <p className="eric-signal__label">
                      {"made" in chosen ? NAMES[chosen.made.record.kind] : "written" in chosen ? NAMES[chosen.written.kind] : "own" in chosen ? A.tab : C.savedStatus}
                    </p>
                    <h3 className="reading-pane__title" id="reading-pane-heading" ref={paneHeading} tabIndex={-1}>
                      {"made" in chosen ? chosen.made.record.title : "written" in chosen ? chosen.written.title : "own" in chosen ? chosen.own.title : chosen.saved.title}
                    </h3>
                  </div>
                </div>

                <dl className="reading-pane__meta">
                  {(
                    ("made" in chosen
                      ? [
                          [C.meta.changed, touchedTag(chosen.made.lastOn, loop.today)],
                          [C.meta.went, [chosen.made.record.channel, chosen.made.record.contact].filter(Boolean).join(" · ")],
                          [C.meta.plan, chosen.made.areaName],
                          [C.meta.status, statusLabel(chosen.made.record)],
                          [C.meta.version, chosen.made.versions > 1 ? String(chosen.made.versions) : undefined],
                        ]
                      : "written" in chosen
                        ? [
                            [C.meta.changed, touchedTag(chosen.written.savedOn, loop.today)],
                            [C.writtenFor, chosen.written.forLine],
                            [C.meta.status, C.writtenStatus],
                          ]
                      : "own" in chosen
                        ? [
                            [A.meta.added, touchedTag(chosen.own.addedOn, loop.today)],
                            [chosen.own.kind === "file" ? A.meta.file : A.meta.link, chosen.own.source],
                          ]
                        : [
                            [C.meta.from, chosen.saved.from],
                            [C.meta.status, C.savedStatus],
                          ]) as [string, string | undefined][]
                  )
                    .filter((m): m is [string, string] => Boolean(m[1]))
                    .map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                </dl>

                <div className="reading-pane__doc">
                  {"made" in chosen ? (
                    sections ? (
                      sections.map((s) => <Section key={s.id} section={s} edit={edits[s.id]} />)
                    ) : (
                      <>
                        <p>{chosen.made.preview}</p>
                        <p className="reading-pane__note">{C.onlyPreview}</p>
                      </>
                    )
                  ) : "written" in chosen ? (
                    chosen.written.paragraphs.map((para, i) => <p key={i}>{para}</p>)
                  ) : "own" in chosen ? (
                    <>
                      {chosen.own.tags.length ? (
                        <ul className="eric-section__chips" aria-label={A.meta.tags}>
                          {chosen.own.tags.map((t) => (
                            <li key={t} className="eric-section__chip">
                              {t}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <p className={chosen.own.note ? undefined : "reading-pane__note"}>{chosen.own.note || A.noNote}</p>
                      <p className="reading-pane__note">{A.later}</p>
                    </>
                  ) : (
                    <>
                      <p>{chosen.saved.body}</p>
                      <p className="feed-item__why">{chosen.saved.lead}</p>
                    </>
                  )}
                </div>

                <div className="reading-pane__actions">
                  {"made" in chosen ? (
                    <>
                      <Link href={artifactHref(chosen.id)} className="btn btn--primary btn--md">
                        {C.next[chosen.made.record.state] ?? C.next.closed}
                        <span className="u-visually-hidden">: {chosen.made.record.title}</span>
                      </Link>
                      <Button variant="secondary" onClick={copyText}>
                        {C.copy}
                      </Button>
                    </>
                  ) : "written" in chosen ? (
                    <Button variant="secondary" onClick={copyText}>
                      {C.copy}
                    </Button>
                  ) : "own" in chosen ? (
                    <>
                      {chosen.own.kind === "link" ? (
                        <Button variant="secondary" onClick={copyText}>
                          {A.copyLink}
                        </Button>
                      ) : null}
                      <Button
                        variant="secondary"
                        aria-label={A.removeName(chosen.own.title)}
                        onClick={() => {
                          onRemove(chosen.id);
                          setChosenId(null);
                          setSaid(A.removed(chosen.own.title));
                        }}
                      >
                        <Icon name="trash" size={16} />
                        {A.remove}
                      </Button>
                    </>
                  ) : (
                    <Button variant="secondary" onClick={onOpenInsights}>
                      {C.openInsights}
                    </Button>
                  )}
                  <output className="reading-pane__copied">{copied}</output>
                </div>
              </>
            ) : null}
          </section>
        </div>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} label={A.heading}>
        {adding ? (
          <AddOwn
            today={loop.today}
            onCancel={() => setAdding(false)}
            onAdd={(item) => {
              onAdd(item);
              setAdding(false);
              setKind(OWN);
              setQuery("");
              setChosenId(item.id);
              setSaid(A.added(item.title));
            }}
          />
        ) : null}
      </Sheet>
    </div>
  );
}
