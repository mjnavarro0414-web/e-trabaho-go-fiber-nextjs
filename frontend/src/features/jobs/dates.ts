/** Deadlines are whole days in Philippine time, as "2027-01-15". */

import { english, type T } from "@/lib/i18n/translate";
import { inTagalog } from "@/lib/utils";

const isoDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" });
const longDay = new Intl.DateTimeFormat("en", {
  dateStyle: "long",
  timeZone: "UTC",
});

/** Call only while handling a request, so the date is never baked in. */
export const manilaToday = () => isoDay.format(new Date());

export const formatDay = (day: string, t: T = english) =>
  inTagalog(longDay.format(new Date(day)), t);

const daysUntil = (day: string, today: string) =>
  Math.round((Date.parse(day) - Date.parse(today)) / 86_400_000);

/** The deadline day itself still counts as open. */
export const isClosed = (deadline: string, today: string) =>
  daysUntil(deadline, today) < 0;

export function timeLeft(deadline: string, today: string) {
  const days = daysUntil(deadline, today);
  if (days < 0) return "Closed";
  if (days === 0) return "Last day to apply";
  return days === 1 ? "1 day left" : `${days} days left`;
}

/** The Philippine date of a moment, as "2027-01-15". */
export const manilaDay = (date: Date) => isoDay.format(date);
