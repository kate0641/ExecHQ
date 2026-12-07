import { useStepNav } from "@/lib/step-nav";
import { resetCheckIns } from "./check-in-store";
import { resetWelcome } from "./welcome-seen";
import { DAYS, HOME_COPY, type Day } from "./home-days";
import { startDay, useHome } from "@/flows/execengine-mvp/store";
import { fillWhoYouAre, unfillWhoYouAre } from "@/flows/execengine-mvp/north-star";

const DAY_ITEMS = DAYS.map((d) => ({ id: String(d), label: HOME_COPY.dayLabel(d) }));

/** The reviewer's day bar (Day 1, 3, 7, 20) at the top of the window, declared once by the MVP's
 *  page so it stays as she moves between sections. Picking a day starts it afresh; Day 1 also starts the check-ins again. From Day 3 on she
 *  has filled in Who you are on Presence, so any of its four cards left empty takes the sample's; Day 1 puts them back, and
 *  opens the welcome over Home again. */
export function useDayBarControl(): Day {
  const home = useHome();
  useStepNav(DAY_ITEMS, String(home.day), (id) => {
    const picked = Number(id) as Day;
    if (picked === 1) {
      resetCheckIns();
      unfillWhoYouAre();
      resetWelcome();
    } else fillWhoYouAre();
    startDay(picked);
  });
  return home.day;
}

/** The day the reviewer picked. The bar itself is declared once, by the MVP's page. */
export function useDayBar(): Day {
  return useHome().day;
}
