import { z } from "zod";

import { addDays } from "./format";
import { BOOKING_PRICE_UNITS, TIME_SLOTS } from "./types";

/** How far ahead a client can book. */
export const BOOKING_DAYS_AHEAD = 180;

/** The last day a client can pick, counted from `today` ("2027-01-15"). */
export const lastBookingDay = (today: string) =>
  addDays(today, BOOKING_DAYS_AHEAD);

/** How long the client has to mark work done before the provider can. */
export const CLIENT_DAYS_TO_FINISH = 7;

/** How long the provider has to say they did come, after a no-show report. */
export const DAYS_TO_ANSWER_NO_SHOW = 7;

/** The first day the provider can mark a job done themselves. */
export const providerFinishDay = (scheduledOn: string) =>
  addDays(scheduledOn, CLIENT_DAYS_TO_FINISH + 1);

export const reviewSchema = z.object({
  bookingId: z.uuid(),
  rating: z.coerce
    .number()
    .int()
    .min(1, "Choose 1 to 5 stars.")
    .max(5, "Choose 1 to 5 stars."),
  comment: z
    .string()
    .trim()
    .max(500, "Use 500 characters or fewer.")
    .transform((value) => value || null),
});

/** An optional amount someone typed: "₱1,200" becomes "1200". */
export const pesoAmount = z
  .string()
  .trim()
  .transform((value) => value.replace(/[₱,\s]/g, ""))
  .refine(
    (value) => value === "" || /^\d{1,8}(\.\d{1,2})?$/.test(value),
    "Enter an amount in pesos, like 700.",
  )
  .transform((value) => value || null);

/** `today` is the Philippine date the request is made on. */
export const bookingRequestSchema = (today: string) =>
  z
    .object({
      categoryId: z.coerce
        .number()
        .int()
        .positive("Choose the kind of work."),
      description: z
        .string()
        .trim()
        .min(1, "Say what you need done.")
        .max(500, "Use 500 characters or fewer."),
      scheduledOn: z.iso
        .date("Choose a date.")
        .refine((day) => day >= today, "Choose today or a later date.")
        .refine(
          (day) => day <= lastBookingDay(today),
          `Choose a date within ${BOOKING_DAYS_AHEAD} days.`,
        ),
      timeSlot: z.enum(TIME_SLOTS, { error: "Choose a time." }),
      barangay: z
        .string()
        .trim()
        .min(1, "Enter the barangay.")
        .max(100, "Use 100 characters or fewer."),
      address: z
        .string()
        .trim()
        .max(200, "Use 200 characters or fewer.")
        .transform((value) => value || null),
      priceAmount: pesoAmount,
      priceUnit: z.enum(BOOKING_PRICE_UNITS, { error: "Choose one." }),
    })
    // Without an amount the unit means nothing.
    .transform((data) => ({
      ...data,
      priceUnit: data.priceAmount === null ? null : data.priceUnit,
    }));
