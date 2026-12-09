/**
 * Dates set in small capitals (eyebrows and grey labels) use the short form, "Fri, Oct 9, 2026",
 * so they fit on one line beside or above a title. Dates in running text keep lib/loop's fullDate.
 */
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-10-09" → "Fri, Oct 9, 2026". */
export function shortCapsDate(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}`;
}

/**
 * The short form, for dates whose time frame is plain from the page: this week, recent days, the
 * near future. No weekday and no year (9 Dec). "2026-12-03" → "Dec 3"; with an end date, a range:
 * "Dec 3 – 8", or "Dec 30 – Jan 5" across a month.
 */
export function monthDay(date: string, end?: string): string {
  const a = new Date(`${date}T00:00:00Z`);
  const from = `${MONTHS[a.getUTCMonth()]} ${a.getUTCDate()}`;
  if (!end) return from;
  const b = new Date(`${end}T00:00:00Z`);
  return `${from} – ${b.getUTCMonth() === a.getUTCMonth() ? "" : `${MONTHS[b.getUTCMonth()]} `}${b.getUTCDate()}`;
}
