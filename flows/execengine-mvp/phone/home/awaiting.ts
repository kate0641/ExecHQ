import { OPPORTUNITIES } from "@/mock/desktop";
import { AWAITING, submittedItem, type DoneItem } from "./home-days";
import { useHome } from "@/flows/execengine-mvp/store";

/** What she has sent, posted or gone to and not yet heard back on, newest first: the pitches she
 *  marked submitted in Upcoming, then the day's. Shared by Home's Awaiting Feedback and the
 *  Library. */
export function useAwaiting(): DoneItem[] {
  const home = useHome();
  return [
    ...home.deadlines
      .filter((d) => d.submitted)
      .sort((a, b) => (b.submittedOn ?? 0) - (a.submittedOn ?? 0))
      .map((d) => submittedItem(d.id, OPPORTUNITIES.find((o) => o.id === d.id)?.name ?? d.id, d.submittedOn ?? home.day)),
    ...AWAITING[home.day],
  ];
}
