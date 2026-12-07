import { defineComponentStates } from "@/components/types";
import { NOT_AN_INPUT } from "@/components/not-applicable";
import { PAST_WEEKS_COPY } from "@/flows/execengine-mvp/phone/home/week-review";
import { PastWeeks, type PastWeek } from "./PastWeeks";

const noop = () => {};
const ORDINAL = ["first", "second", "third", "fourth", "fifth"];
const review = (n: number, detail: string) => ({
  kind: "review" as const,
  title: `Your ${ORDINAL[n - 1]} week in review`,
  detail,
  action: "See your week",
  actionName: `See your week in review, week ${n}`,
  onClick: noop,
});
const checkIn = (n: number) => ({
  kind: "check-in" as const,
  title: n === 1 ? "Your first weekly check-in" : "Your weekly check-in",
  detail: "Not had yet. It still counts, and it shapes your Next Moves.",
  action: "Start my check-in",
  actionName: `Start your check-in for week ${n}`,
  onClick: noop,
});

const DATES = ["Thu 3 – Tue 8 Dec", "Wed 9 – Tue 15 Dec", "Wed 16 – Tue 22 Dec", "Wed 23 – Tue 29 Dec", "Wed 30 Dec – Tue 5 Jan"];
const SUMMARIES = [
  "Nine moves in six days.",
  "Six moves, and a room of planning leaders.",
  "Eight moves, and your second post.",
  "A quiet week over the holidays.",
  "Seven moves, and your talk pitch went in.",
];
const week = (n: number, items: PastWeek["items"]): PastWeek => ({ id: `week-${n}`, name: `Week ${n}`, dates: DATES[n - 1], items });

const week1 = week(1, [review(1, SUMMARIES[0]), checkIn(1)]);
const five = [5, 4, 3, 2, 1].map((n) => week(n, [review(n, SUMMARIES[n - 1])]));

const base = {
  headingId: "past-weeks-demo",
  labels: PAST_WEEKS_COPY,
  weeks: [week1],
};

export const pastWeeksStates = defineComponentStates({
  name: "PastWeeks",
  group: "cards",
  status: "draft",
  flows: ["execengine-mvp"],
  description:
    "Her past weeks on Presence, under her Signal Picture, so nothing from Home goes away when its day has passed: each week's week in review, and its weekly check-in if she hasn't had it yet. Newest week first; the newest three show, and See more opens the rest in a modal. Each button opens what it did on Home.",
  component: PastWeeks,
  notApplicable: {
    disabled: "Each week in review and check-in can always be opened.",
    loading: "Written from her weeks; there is nothing to wait for.",
    error: "Nothing on it can fail.",
    empty: "Presence leaves it out until there is a week to show.",
    filled: NOT_AN_INPUT,
  },
  variants: [
    { label: "Default — a week in review and a check-in not had", props: base },
    { label: "Two weeks, newest first", props: { ...base, weeks: [week(2, [review(2, SUMMARIES[1]), checkIn(2)]), week1] } },
    { label: "Only a week in review", description: "She had that week's check-in.", props: { ...base, weeks: [week(1, [review(1, SUMMARIES[0])])] } },
    { label: "Only a check-in", description: "Before her first week in review is out.", props: { ...base, weeks: [week(1, [checkIn(1)])] } },
    { label: "More than three weeks — See more", description: "The newest three show; See more opens the other two.", props: { ...base, weeks: five } },
    { label: "See more — open", description: "The modal with her earlier weeks.", props: { ...base, weeks: five, demo: "more-open" as const } },
    {
      label: "Long text",
      props: {
        ...base,
        weeks: [
          week(1, [
            review(1, "Nine moves in six days: a post people read, a pitch to a show your peers listen to, a room of measurement leaders, and a talk draft kept for later."),
            checkIn(1),
          ]),
        ],
      },
    },
    { label: "Button — hover", props: { ...base, demo: "hover" as const } },
    { label: "Button — focus", props: { ...base, demo: "focus" as const } },
    { label: "Button — pressed", props: { ...base, demo: "active" as const } },
  ],
});
