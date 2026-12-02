"use client";

import { useState } from "react";
import { Icon } from "@/components/primitives/Icon";
import { LiteAgent, type AgentTopic } from "@/flows/lite/LiteAgent";

/**
 * ExecEngine Lite, Home's Today: Today's Insight (Eric, 2 Dec). One thing worth knowing today,
 * tied to her plan, and Go deeper opens the advisor on it in a drawer. Invented for the demo, drawn
 * from the lead read in today's Briefing so the two agree.
 */
const COPY = {
  eyebrow: "Today’s insight",
  title: "New scope is handed out in planning, not posted later",
  body: "Most new remits are decided during annual planning, often before a role exists. The leaders who get them have already written the problem into the plan.",
  tie: "Your Q1 planning review is where this happens for you.",
  source: "From today’s Briefing · Marlow Management Review",
  deeper: "Go deeper",
};

const TOPIC: AgentTopic = {
  label: "ExecEngine: today’s insight",
  opening: [
    "Today’s insight: new scope is usually handed out in planning, before anyone posts a role.",
    "You’re writing part of the Q1 plan, so you’re in the room where that happens. What would you like to know?",
  ],
  replies: [
    {
      label: "What does this mean for me?",
      answer: [
        "The planning document is the one place where saying what you want to take on reads as useful, not ambitious.",
        "If there’s a gap in next year’s plan you could own, the Q1 review is when to name it, with your thinking already on the page.",
      ],
    },
    {
      label: "What should I do about it?",
      answer: [
        "Pick one problem next year’s plan doesn’t yet have an owner for.",
        "Write three lines on it before the review: what it costs now, what fixing it would take, and who would need to be involved.",
        "Then talk it through with whoever signs the plan off, before it’s signed.",
      ],
    },
    {
      label: "Where does this come from?",
      answer: [
        "It’s the lead read in today’s Briefing, from Marlow Management Review: “How planning season decides who gets new work.”",
        "It’s here because you lead the planning workstream, and the Q1 review is on your plan.",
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
      <p className="lite-insight__eyebrow">
        <Icon name="lightbulb" size={16} />
        {COPY.eyebrow}
      </p>
      <h3 className="lite-insight__title" id="today-insight-title">
        {COPY.title}
      </h3>
      <p className="lite-insight__body">{COPY.body}</p>
      <p className="lite-insight__tie">{COPY.tie}</p>
      <p className="lite-insight__source">{COPY.source}</p>
      <button type="button" className="link link--standalone lite-insight__deeper" onClick={() => setOpen(true)}>
        <Icon name="message" size={16} />
        {COPY.deeper}
      </button>
      <LiteAgent open={open} topic={TOPIC} onClose={() => setOpen(false)} />
    </section>
  );
}
