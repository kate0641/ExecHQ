"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { BriefingEditorial } from "@/components/homepage/BriefingEditorial";
import { AssetLibrary } from "./AssetLibrary";
import { HomeSignals } from "./HomeSignals";
import { HomeTools } from "./HomeTools";
import { useWeeklyCheckIn } from "./WeeklyCheckIn";
import { PlanTrail } from "./PlanTrail";
import { TodayInsight } from "./TodayInsight";
import { TodayTask } from "./TodayTask";
import { liteHref } from "@/flows/erik-lite/href";
import { useLiteLoop } from "@/flows/erik-lite/records";
import { BRIEFING_STUB as B, HOME_COPY as C } from "@/mock/homepage";
import { shortCapsDate } from "@/components/dates";
import { SKIES, pickedSky, subscribeSky, type Sky } from "@/components/hub/SnapshotPicker/sky-store";

/**
 * ExecEngine Lite's Home, becoming one long page with the Playbook in it (Eric, 2 Dec), built in
 * stages. Stage 1: Today at the top (Today's Task, Today's Insight and the Briefing). Stage 2: Your
 * Plan under it, its steps with a ring each, in place of the horizon rings. Stage 3: Signals, with
 * Dig deeper, and the Asset Library. Stage 4: the four Tools, then the library last. Stay on track left Home to become the weekly
 * check-in, a modal (./WeeklyCheckIn).
 *
 * Homepage Concept 4b — Combined, with the weekly check-in. Concept 4 with one addition in Stay on track (./InProgress): the
 * readiness pulse that feeds the Admin Dashboard's Concept 1b.
 *
 * Concept 4, as it was:
 *
 * Built from the three concepts on 2026-10-02, from Kate's notes. Top to
 * bottom: the map, three rings with what is in each one under it; what she
 * has in progress; today's Briefing, as the editorial card; and Your Signal
 * Picture, with a way into the detail on the Plan page.
 *
 * The map shows what she is on and what is still on it. An action she has
 * not started only opens to read about it, where she starts it or says it is
 * not for her; it never goes straight to a tool.
 */

const BRIEFING = liteHref("daily-briefing", "concept-2");
const TODAY_HEADING = "Today";
/** The sky behind the greeting follows the hour she opens Home: dawn from
 *  5, day from 9, dusk from 17 and night from 20. */
function skyAt(hour: number): Sky {
  if (hour >= 5 && hour < 9) return "dawn";
  if (hour >= 9 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

/** The greeting's part of the day: morning until noon, afternoon until 5pm,
 *  then evening, shared by dusk and night. */
type Part = "morning" | "afternoon" | "evening";
function partAt(hour: number): Part {
  if (hour >= 5 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  return "evening";
}

/** Her clock, read when Home is drawn, as "sky part". For review, the
 *  dock's sky switcher, or ?sky=dawn (day, dusk, night) in the address, shows
 *  that sky at any hour, with a greeting that belongs to it. */
function currentMoment(): string {
  const hour = new Date().getHours();
  const asked = pickedSky() ?? SKIES.find((s) => s === new URLSearchParams(window.location.search).get("sky"));
  if (!asked) return `${skyAt(hour)} ${partAt(hour)}`;
  const part: Part =
    asked === "dawn" ? "morning" : asked === "day" ? (skyAt(hour) === "day" ? partAt(hour) : "afternoon") : "evening";
  return `${asked} ${part}`;
}

/* Nothing re-draws the sky as time passes; only the dock's switcher does. */

export function LiteHome() {
  const loop = useLiteLoop();
  /* The server, which has no clock of hers, draws a day morning. */
  /* Once she scrolls, the status bar and Safari's address bar stop showing
     the top of the sky and take the sky's middle colour. */
  const homeRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const home = homeRef.current;
    const screen = home?.closest<HTMLElement>(".device__display");
    const scroller = home?.closest<HTMLElement>(".device__content");
    if (!home || !screen || !scroller) return;
    /* How far the sky has scrolled up under the status bar, stopping once
       its middle colour is there, about when the rings reach it. */
    const update = () => {
      /* Today's top is about where the sky's middle colour sits. */
      const rings = home.querySelector<HTMLElement>(".lite-today");
      const reach = Math.max(60, (rings?.getBoundingClientRect().top ?? 0) - scroller.getBoundingClientRect().top + scroller.scrollTop);
      /* The status bar's slice of sky moves with the page, so the two stay
         one sky, and stops once the middle colour reaches it. */
      screen.style.setProperty("--sky-scrolled", `${Math.min(reach, Math.max(0, scroller.scrollTop))}px`);
    };
    update();
    scroller.addEventListener("scroll", update, { passive: true });
    return () => {
      scroller.removeEventListener("scroll", update);
      screen.style.removeProperty("--sky-scrolled");
    };
  }, []);
  const [sky, part] = useSyncExternalStore(subscribeSky, currentMoment, () => "day morning").split(" ") as [Sky, Part];
  const [announce, setAnnounce] = useState("");
  const weekly = useWeeklyCheckIn(loop);
  return (
    <div className="map-home lite-home" ref={homeRef}>
      <h1 className="u-visually-hidden">Home</h1>
      <div className="map-home__lead">
        <p className="map-home__greeting" data-sky={sky}>
          {/* The date is in the menu bar, so the greeting stays. */}
          <b>{C.greeting(loop.account.name ?? "", part)}</b>
        </p>
        {/* Today (Eric, 2 Dec): the task, the insight and the Briefing, at the top of the one long page. */}
        <section className="map-home__section lite-today" aria-labelledby="today-heading">
          {/* No visible heading: Today is the top of the page (Kate, 2 Dec). */}
          <h2 className="u-visually-hidden" id="today-heading">
            {TODAY_HEADING}
          </h2>
          <div className="lite-today__grid">
            <div className="lite-today__task">
              <TodayTask />
              {weekly.line}
            </div>
            <TodayInsight />
            <div className="lite-today__briefing">
              <BriefingEditorial
                href={BRIEFING}
                heading={B.heading}
                meta={B.meta(shortCapsDate(loop.today), B.reads)}
                reads={B.list}
              />
            </div>
          </div>
        </section>
        <PlanTrail />
      </div>
      <div className="map-home__side">
        <HomeSignals onAnnounce={setAnnounce} />
        <HomeTools />
        <AssetLibrary />
        <output className="u-visually-hidden">{announce}</output>
      </div>
      {weekly.modal}
    </div>
  );
}

export default LiteHome;
