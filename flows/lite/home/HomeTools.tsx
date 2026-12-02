"use client";

import Link from "next/link";
import { Icon } from "@/components/primitives/Icon";
import { TOOL_ICONS } from "@/components/playbook/ToolPicker/ToolPicker";
import { liteHref } from "@/flows/lite/href";
import { libraryItems } from "@/lib/library";
import { useLoop } from "@/lib/loop-store";
import { draftMeta, flowFor, usePlaybook } from "@/lib/playbook-store";
import { TOOLS, TOOL_ORDER } from "@/mock/playbook";

/**
 * ExecEngine Lite, Home's Tools (Eric, 2 Dec): the Playbook's four tools at the foot of Home, now
 * that the Playbook has left Lite's menu. Each starts something new, and each links to what she has
 * already made with it, in her library.
 */
const COPY = {
  heading: "Tools",
  inLibrary: (n: number) => (n === 1 ? "1 in your library" : `${n} in your library`),
  noneYet: "None in your library yet",
};

export function HomeTools() {
  const loop = useLoop();
  const playbook = usePlaybook();
  const flow = liteHref("playbook-flow", flowFor(playbook));
  const library = liteHref("playbook", "concept-2");
  const items = libraryItems(loop.records, draftMeta(playbook));

  return (
    <section className="map-home__section lite-tools" aria-labelledby="tools-heading">
      <h2 className="map-home__heading" id="tools-heading">
        {COPY.heading}
      </h2>
      <ul className="lite-tools__list">
        {TOOL_ORDER.map((kind) => {
          const tool = TOOLS[kind];
          const count = items.filter((i) => i.record.kind === kind).length;
          return (
            <li key={kind} className="card lite-tools__card">
              <span className="lite-tools__icon" aria-hidden="true">
                <Icon name={TOOL_ICONS[kind]} size={20} />
              </span>
              <h3 className="lite-tools__name">{tool.name}</h3>
              <p className="lite-tools__what">{tool.short}</p>
              <Link href={`${flow}?tool=${kind}`} className="btn btn--secondary btn--md btn--full">
                {tool.start}
              </Link>
              {count ? (
                <Link href={`${library}?folder=${kind}`} className="link lite-tools__library" aria-label={`${COPY.inLibrary(count)}: ${tool.name}`}>
                  <Icon name="folder" size={16} />
                  {COPY.inLibrary(count)}
                </Link>
              ) : (
                <p className="lite-tools__library is-empty">
                  <Icon name="folder" size={16} />
                  {COPY.noneYet}
                </p>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
