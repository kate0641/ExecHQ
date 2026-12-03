"use client";

import Link from "next/link";
import { useState } from "react";
import { SignalPicture } from "@/components/homepage/SignalPicture";
import { Icon } from "@/components/primitives/Icon";
import { shortCapsDate } from "@/components/dates";
import { LiteAgent, type AgentTopic } from "@/flows/erik-lite/LiteAgent";
import { liteHref } from "@/flows/erik-lite/href";
import { fullDate } from "@/lib/loop";
import { useLiteLoop } from "@/flows/erik-lite/records";
import { usePlaybookLinks } from "@/lib/playbook-links";
import { hasBaseline, signalRows, withAdded } from "@/lib/presence";
import { useAddedPresence, useBaseline, useCurrent } from "@/lib/presence-store";
import { dismissSpark, useDismissedSparks } from "@/lib/spark-dismissal";
import { sparksFor } from "@/lib/sparks";
import { useViewport } from "@/lib/viewport-context";
import { PRESENCE_STUB as PR, SPARK_COPY as SP } from "@/mock/accounts-stub";
import { SIGNAL_PICTURE_COPY as SPC } from "@/mock/homepage";

/**
 * ExecEngine Lite, Home's Signals (Eric, 2 Dec): her Signal Picture, and Dig deeper, which opens the
 * advisor on her signals and what is moving among leaders like her. Entering a starting point stays
 * on the Signals page; Home only points there.
 */
const COPY = {
  deeper: "Dig deeper",
  deeperName: "Dig deeper on your signals",
  empty: "Add where you’re starting from, so you can see how your visibility changes as you go.",
  add: "Add your starting point",
};

const SIGNALS = liteHref("signals", "concept-2");

type Row = { id: string; label: string; then: string | number; now: string | number };

/** A label mid-sentence: lower case, except a name like LinkedIn. */
const inSentence = (label: string) => (/^[A-Z][a-z]+[A-Z]/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1));

const num = (s: string | number) => (typeof s === "number" ? s : Number(s.replace(/[^\d.-]/g, "")));

/** The advisor on her signals: what has moved, what is moving among leaders like her, what to try. */
function topicFor(rows: readonly Row[], since: string): AgentTopic {
  const moved = rows.filter((r) => num(r.now) > num(r.then));
  const most = [...moved].sort((a, b) => num(b.now) / Math.max(1, num(b.then)) - num(a.now) / Math.max(1, num(a.then)))[0];
  return {
    label: "ExecEngine: your signals",
    opening: [
      rows.length
        ? moved.length
          ? `Since ${since}, ${moved.length === 1 ? "one of your signals has" : `${moved.length} of your signals have`} moved: ${moved
              .map((r) => `${inSentence(r.label)} from ${r.then} to ${r.now}`)
              .join("; ")}.`
          : `Since ${since}, your signals have held steady. That’s normal early in a plan.`
        : "You haven’t added a starting point yet, so there’s nothing to compare against.",
      "Want to look at what’s moving, what’s happening among leaders like you, or what to try next?",
    ],
    replies: [
      {
        label: "What’s moving most?",
        answer: most
          ? [
              `For its size, the biggest move is ${inSentence(most.label)}: from ${most.then} to ${most.now}.`,
              "Things that move in one area tend to pull the others along: people who find you there go on to read, invite and quote you.",
            ]
          : ["Nothing has moved enough yet to call it a trend. Give it a few weeks of steady work."],
      },
      {
        label: "What are leaders like me doing?",
        answer: [
          "Among senior leaders, short posts about a decision you made, and why, tend to travel further than announcements.",
          "Being quoted in your industry’s trade press is often a quicker way in than general business press.",
          "These are patterns ExecEngine watches across leaders at your level, not rules.",
        ],
      },
      {
        label: "What should I try next?",
        answer: [PR.tryThis.title + ".", PR.tryThis.why],
      },
    ],
    typed: [
      "Good question. In the full product ExecEngine answers in its own words, from your signals and what it sees across leaders like you.",
      "For now, try one of the questions below.",
    ],
  };
}

export function HomeSignals({ onAnnounce }: { onAnnounce: (text: string) => void }) {
  const loop = useLiteLoop();
  const links = usePlaybookLinks();
  const web = useViewport().viewport === "web";
  const addedPresence = useAddedPresence();
  const baseline = useBaseline();
  const current = useCurrent();
  const dismissed = useDismissedSparks();
  const [asking, setAsking] = useState(false);

  // On the first return nobody has entered a starting point yet.
  const items = withAdded(addedPresence);
  const seeded = loop.homeState !== "first-return";
  const picture = hasBaseline(baseline, seeded);
  const rows: Row[] = signalRows(loop.today, items, baseline, seeded, () => "", current).map(({ id, label, then, now }) => ({ id, label, then, now }));
  const note = sparksFor(loop.today, dismissed, items).find((n) => n.id.startsWith("presence:"));
  const since = shortCapsDate(loop.account.plan.startedOn);

  const deeper = (
    <button type="button" className="lite-task__icon lite-task__deeper" onClick={() => setAsking(true)}>
      <Icon name="spark" size={20} />
      <span className="lite-task__tip" aria-hidden="true">
        {COPY.deeper}
      </span>
      <span className="u-visually-hidden">{COPY.deeperName}</span>
    </button>
  );

  return (
    <div className="lite-signals">
      <SignalPicture
        name={SPC.heading}
        asOf={SPC.asOf(since)}
        rows={rows}
        thenLabel="Start"
        nowLabel="Now"
        spark={
          note
            ? {
                items: [{ id: note.id, source: note.source, text: note.text }],
                label: SP.label,
                dismissLabel: SP.dismiss,
                dismissName: SP.dismissNote,
                closeIcon: true,
                kicker: note.kicker,
                onDismiss: (id) => {
                  dismissSpark(id);
                  onAnnounce("");
                },
              }
            : undefined
        }
        next={{ label: SPC.nextLabel, title: PR.tryThis.title, why: PR.tryThis.why, href: links.forStep("pitch-podcast"), actionLabel: SPC.nextAction, aside: deeper }}
        detailHref={SIGNALS}
        detailLabel={SPC.detailLabel}
        empty={
          picture ? undefined : (
            <>
              <p className="account-card__text">{COPY.empty}</p>
              <Link href={SIGNALS} className="btn btn--secondary btn--md account-card__cta">
                {COPY.add}
              </Link>
            </>
          )
        }
        headingId="signal-picture-heading"
        className="signal-picture--card"
        nextOutside={!web}
      />
      {asking ? <LiteAgent open topic={topicFor(picture ? rows : [], fullDate(loop.account.plan.startedOn).split(", ")[1] ?? since)} onClose={() => setAsking(false)} /> : null}
    </div>
  );
}
