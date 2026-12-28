import { english, type T } from "@/lib/i18n/translate";
import { inTagalog } from "@/lib/utils";

const time = new Intl.DateTimeFormat("en-PH", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Manila",
});

/** "Jan 15, 2027, 3:04 PM", in Philippine time. */
export const formatMessageTime = (date: Date, t: T = english) =>
  inTagalog(time.format(date), t);
