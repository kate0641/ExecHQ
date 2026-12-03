"use client";

import { useRouter } from "next/navigation";
import { LibraryFolder } from "@/components/playbook/LibraryFolder";
import { liteHref } from "@/flows/erik-lite/href";
import { usePlaybookPage } from "@/flows/erik-lite/playbook/usePlaybookPage";
import { fullDate } from "@/lib/loop";
import { LIBRARY_COPY, TOOL_ORDER } from "@/mock/playbook";

const F = LIBRARY_COPY.folders;

/**
 * ExecEngine Lite, Home's library (option A, Kate 2 Dec): the Playbook's library as it is there,
 * four folders, one per tool, each saying when it last changed and how much it holds. A folder
 * opens on its own page; the magnifying glass searches every folder in a sheet.
 */
export function AssetLibrary() {
  const p = usePlaybookPage("concept-2");
  const router = useRouter();
  const playbook = liteHref("playbook", "concept-2");

  return (
    <section className="map-home__section library lite-library" aria-labelledby={p.libraryId}>
      {p.libraryHeader}
      {p.empty ?? (
        <div className="library-folders">
          {TOOL_ORDER.map((kind) => {
            const items = p.all.filter((i) => i.record.kind === kind);
            return (
              <LibraryFolder
                key={kind}
                tool={kind}
                name={F.names[kind]}
                summary={items[0] ? F.lastChange(fullDate(items[0].lastOn)) : F.empty}
                date={items.length ? F.items(items.length) : undefined}
                dateLabel=""
                onOpen={() => router.push(`${playbook}?folder=${kind}`)}
              />
            );
          })}
        </div>
      )}
      {p.sheet}
    </section>
  );
}
