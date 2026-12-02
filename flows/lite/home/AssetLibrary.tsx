"use client";

import Link from "next/link";
import { LoopStatus } from "@/components/loop/LoopStatus";
import { Icon } from "@/components/primitives/Icon";
import { liteHref } from "@/flows/lite/href";
import { libraryItems, touchedTag, type LibraryItem } from "@/lib/library";
import { useLoop } from "@/lib/loop-store";
import { draftMeta, flowFor, usePlaybook } from "@/lib/playbook-store";

/**
 * ExecEngine Lite, Home's Asset Library (Eric, 2 Dec): what she has made with the Playbook, on Home.
 * Drafts she is still working on, then the pieces that are finished, the newest of each; each
 * opens where she left it. The whole library is a link away.
 */
const COPY = {
  heading: "Your library",
  drafts: "Still drafting",
  finished: "Finished",
  noDrafts: "No drafts open.",
  noFinished: "Nothing finished yet. Your first piece lands here once it’s ready.",
  all: "Open your library",
  empty: "Nothing here yet. Your first draft starts from Today’s task.",
};

const SHOWN = 3;
const DRAFTING = new Set(["drafted", "in-progress"]);

export function AssetLibrary() {
  const loop = useLoop();
  const playbook = usePlaybook();
  const flow = liteHref("playbook-flow", flowFor(playbook));
  const all = libraryItems(loop.records, draftMeta(playbook)).sort((a, b) => b.lastOn.localeCompare(a.lastOn));
  const drafts = all.filter((i) => DRAFTING.has(i.record.state));
  const finished = all.filter((i) => !DRAFTING.has(i.record.state));

  const row = (item: LibraryItem) => (
    <li key={item.record.id} className="lite-library__item">
      <Link href={`${flow}?artifact=${encodeURIComponent(item.record.id)}`} className="lite-library__link">
        <span className="lite-library__text">
          <span className="lite-library__title">{item.record.title}</span>
          <span className="lite-library__meta">
            {item.tool} · {touchedTag(item.lastOn, loop.today)}
          </span>
        </span>
        <LoopStatus record={item.record} detail={false} className="lite-library__status" />
        <Icon name="chevron" size={16} className="lite-library__go" />
      </Link>
    </li>
  );

  const group = (id: string, label: string, items: LibraryItem[], none: string) => (
    <div className="lite-library__group">
      <h3 className="lite-library__label" id={id}>
        {label}
      </h3>
      {items.length ? (
        <ul className="lite-library__list" aria-labelledby={id}>
          {items.slice(0, SHOWN).map(row)}
        </ul>
      ) : (
        <p className="lite-library__none">{none}</p>
      )}
    </div>
  );

  return (
    <section className="map-home__section lite-library" aria-labelledby="library-home-heading">
      <h2 className="map-home__heading" id="library-home-heading">
        {COPY.heading}
      </h2>
      <div className="lite-library__card">
        {all.length ? (
          <div className="lite-library__groups">
            {group("library-drafts", COPY.drafts, drafts, COPY.noDrafts)}
            {group("library-finished", COPY.finished, finished, COPY.noFinished)}
          </div>
        ) : (
          <p className="lite-library__none">{COPY.empty}</p>
        )}
        {all.length ? (
          <Link href={liteHref("playbook", "concept-2")} className="link link--standalone lite-library__all">
            {COPY.all}
          </Link>
        ) : null}
      </div>
    </section>
  );
}
