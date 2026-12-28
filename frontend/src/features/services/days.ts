import { say } from "@/lib/i18n/translate";
import { DAYS, type AvailabilitySlot } from "./types";

export const dayLabels: Record<(typeof DAYS)[number], { short: string; long: string }> = {
  mon: { short: say("Mon"), long: say("Monday") },
  tue: { short: say("Tue"), long: say("Tuesday") },
  wed: { short: say("Wed"), long: say("Wednesday") },
  thu: { short: say("Thu"), long: say("Thursday") },
  fri: { short: say("Fri"), long: say("Friday") },
  sat: { short: say("Sat"), long: say("Saturday") },
  sun: { short: say("Sun"), long: say("Sunday") },
};

export const halves = [
  { key: "am", label: say("Morning") },
  { key: "pm", label: say("Afternoon") },
] as const;

export const slotOf = (day: (typeof DAYS)[number], half: "am" | "pm") =>
  `${day}_${half}` as AvailabilitySlot;
