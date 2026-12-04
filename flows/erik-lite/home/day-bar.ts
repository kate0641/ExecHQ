import { useStepNav } from "@/lib/step-nav";
import { resetCheckIns } from "./check-in-store";
import { DAYS, HOME_COPY, type Day } from "./home-days";
import { startDay, useHome } from "./home-store";

const DAY_ITEMS = DAYS.map((d) => ({ id: String(d), label: HOME_COPY.dayLabel(d) }));

/** The reviewer's day bar (Day 1, 3, 7, 20) at the top of the window, on every Erik Lite page that
 *  changes with the day. Picking a day starts it afresh; Day 1 also starts the check-ins again. */
export function useDayBar(): Day {
  const home = useHome();
  useStepNav(DAY_ITEMS, String(home.day), (id) => {
    const picked = Number(id) as Day;
    if (picked === 1) resetCheckIns();
    startDay(picked);
  });
  return home.day;
}
