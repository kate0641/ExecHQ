"use client";

import Link from "next/link";
import { EntryLink } from "@/components/homepage/EntryLink";
import { Icon } from "@/components/primitives/Icon";
import { TOOL_ICONS } from "@/components/playbook/ToolPicker/ToolPicker";
import { liteHref } from "@/flows/erik-lite/href";
import { useLead, usePlaybookPage } from "@/flows/erik-lite/playbook/usePlaybookPage";
import { PLAYBOOK_PAGE, TOOLS, TOOL_ORDER } from "@/mock/playbook";

/**
 * ExecEngine Lite, Home's Tools (option A, Kate 2 Dec): the Playbook's card of four tools as it is
 * there, each its icon, name and what it makes, opening the tool, and the tool her next plan step
 * needs under them. Beside each, how many she has made with it, which opens its folder.
 */
const COPY = {
  heading: "Tools",
  inFolder: (n: number, tool: string) => `${n} in your library from ${tool}`,
};

export function HomeTools() {
  const p = usePlaybookPage("concept-2");
  const lead = useLead();
  const playbook = liteHref("playbook", "concept-2");

  return (
    <section className="map-home__section lite-tools" aria-labelledby="tools-heading">
      <h2 className="map-home__heading" id="tools-heading">
        {COPY.heading}
      </h2>
      <div className="tool-picker tool-picker--card">
        <ul className="tool-picker__list">
          {TOOL_ORDER.map((kind) => {
            const count = p.all.filter((i) => i.record.kind === kind).length;
            return (
              <li key={kind} className={`tool-picker__item${count ? " lite-tools__item" : ""}`}>
                <Link href={p.toolHref(kind)} className="tool-picker__tool">
                  <span className="tool-picker__disc">
                    <Icon name={TOOL_ICONS[kind]} size={20} className="tool-picker__icon" />
                  </span>
                  <span className="tool-picker__text">
                    <span className="tool-picker__name">{TOOLS[kind].label}</span>
                    <span className="tool-picker__short">{TOOLS[kind].short}</span>
                  </span>
                  <Icon name="chevron" size={16} className="tool-picker__go" />
                </Link>
                {count ? (
                  <Link href={`${playbook}?folder=${kind}`} className="lite-tools__count" aria-label={COPY.inFolder(count, TOOLS[kind].label)}>
                    <Icon name="folder" size={16} />
                    {count}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
        {lead ? <EntryLink href={lead.href} icon={TOOL_ICONS[lead.kind]} eyebrow={PLAYBOOK_PAGE.nextOnPlan} title={TOOLS[lead.kind].name} detail={lead.step} /> : null}
      </div>
    </section>
  );
}
