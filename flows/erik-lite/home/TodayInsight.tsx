"use client";

import { useState } from "react";
import { Icon } from "@/components/primitives/Icon";
import { LiteAgent, type AgentTopic } from "@/flows/erik-lite/LiteAgent";

/**
 * ExecEngine Lite, Home's Today: Today's Insight (Eric, 2 Dec; made smaller, option B without its
 * Read more, Kate 2 Dec). The headline and what it means for her; the explanation and where it comes
 * from are the advisor's, behind the spark at the top right, as on Today's Task. Invented for the demo, drawn
 * from the lead read in today's Briefing so the two agree.
 */
const COPY = {
  eyebrow: "Today’s insight",
  title: "New scope is handed out in planning, not posted later",
  tie: "Name the problem you want to own before your next plan is written.",
  deeper: "Go deeper",
  deeperName: "Go deeper on today’s insight",
};

const TOPIC: AgentTopic = {
  label: "ExecEngine: today’s insight",
  opening: [
    "Today’s insight: new scope is usually handed out in planning, before anyone posts a role. Most new remits are decided during annual planning, and the leaders who get them have already written the problem into the plan.",
    "So the time to say what you want to take on is before the plan is written, not after. What would you like to know?",
  ],
  replies: [
    {
      label: "What does this mean for me?",
      answer: [
        "The planning document is the one place where saying what you want to take on reads as useful, not ambitious.",
        "If there’s a gap in next year’s plan you could own, name it while the plan is being written, with your thinking already on the page.",
      ],
    },
    {
      label: "What should I do about it?",
      answer: [
        "Pick one problem next year’s plan doesn’t yet have an owner for.",
        "Write three lines on it: what it costs now, what fixing it would take, and who would need to be involved.",
        "Then talk it through with whoever signs the plan off, before it’s signed.",
      ],
    },
    {
      label: "Where does this come from?",
      answer: [
        "It’s the lead read in today’s Briefing, from Marlow Management Review: “How planning season decides who gets new work.”",
        "It’s here because your plan is about taking on broader scope, and this is where broader scope is decided.",
      ],
    },
  ],
  typed: [
    "Good question. In the full product ExecEngine answers in its own words, from your plan and today’s Briefing.",
    "For now, try one of the questions below.",
  ],
};

export function TodayInsight() {
  const [open, setOpen] = useState(false);
  return (
    <section className="card lite-insight" aria-labelledby="today-insight-title">
      <div className="lite-insight__top">
        <p className="lite-insight__eyebrow">
          <Icon name="lightbulb" size={16} />
          {COPY.eyebrow}
        </p>
        <button type="button" className="lite-task__icon lite-task__deeper lite-insight__spark" onClick={() => setOpen(true)}>
          <Icon name="spark" size={20} />
          <span className="lite-task__tip" aria-hidden="true">
            {COPY.deeper}
          </span>
          <span className="u-visually-hidden">{COPY.deeperName}</span>
        </button>
      </div>
      <h3 className="lite-insight__title" id="today-insight-title">
        {COPY.title}
      </h3>
      <p className="lite-insight__tie">{COPY.tie}</p>
      <LiteAgent open={open} topic={TOPIC} onClose={() => setOpen(false)} />
    </section>
  );
}
