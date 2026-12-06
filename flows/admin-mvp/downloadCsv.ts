import { mvpCohortCsv } from "@/mock/admin-mvp";
import { csvFileName, type Cohort, type Period } from "@/mock/enterprise";

/** Hands the admin the figures on screen as a CSV file, the Signal Picture's included. Made in
 *  the page: nothing is sent anywhere. */
export function downloadCsv(cohort: Cohort, window: Period) {
  const url = URL.createObjectURL(new Blob([mvpCohortCsv(cohort, window)], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = csvFileName(cohort, window);
  link.click();
  URL.revokeObjectURL(url);
}
