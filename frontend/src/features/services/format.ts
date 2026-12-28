import { english, say, type T } from "@/lib/i18n/translate";
import type { BookingPriceUnit, BookingStatus, ShownStatus, TimeSlot } from "./types";

export const timeSlots: Record<TimeSlot, string> = {
  morning: say("Morning"),
  afternoon: say("Afternoon"),
  all_day: say("All day"),
};

export const priceUnits: Record<BookingPriceUnit, string> = {
  job: say("For the whole job"),
  hour: say("Per hour"),
  day: say("Per day"),
  load: say("Per load"),
};

export const bookingStatuses: Record<ShownStatus, string> = {
  requested: say("Waiting for an answer"),
  accepted: say("Accepted"),
  declined: say("Declined"),
  cancelled: say("Cancelled"),
  completed: say("Done"),
  no_show: say("Didn't come"),
  expired: say("Not answered in time"),
};

/** What to call a booking on `today`, a Philippine date. */
export const shownStatus = (
  { status, scheduledOn }: { status: BookingStatus; scheduledOn: string },
  today: string,
): ShownStatus =>
  status === "requested" && scheduledOn < today ? "expired" : status;

const peso = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  trailingZeroDisplay: "stripIfInteger",
});

const pricesPer: Record<BookingPriceUnit, string> = {
  job: say("{price} per job"),
  hour: say("{price} per hour"),
  day: say("{price} per day"),
  load: say("{price} per load"),
};

/** "₱700 per day", or null when no price was given. */
export function formatPrice(
  amount: string | null,
  unit: BookingPriceUnit | null,
  t: T = english,
) {
  if (amount == null) return null;
  const price = peso.format(Number(amount));
  return unit ? t(pricesPer[unit], { price }) : price;
}

/** Moves a day like "2027-01-15" by whole days. */
export const addDays = (day: string, days: number) =>
  new Date(Date.parse(day) + days * 86_400_000).toISOString().slice(0, 10);

/** "4.7 from 9 reviews", or null without any. */
export const formatRating = (
  average: number | string | null,
  total: number | null,
  t: T = english,
) =>
  average != null && total
    ? t("{rating} from {reviews}", {
        rating: Number(average).toFixed(1),
        reviews: plural(total, "review", t),
      })
    : null;

export const plural = (
  n: number,
  /** Its "{n} thing" and "{n} things" need a translation outside the admin area. */
  one: string,
  t: T = english,
) => t(n === 1 ? `{n} ${one}` : `{n} ${one}s`, { n });
