import { z } from "zod";

import { addDays } from "@/features/services/format";
import {
  AVAILABILITY_SLOTS,
  BOOKING_PRICE_UNITS,
  SERVICE_INTENTS,
} from "@/features/services/types";
import { pesoAmount } from "@/features/services/validation";

/** How far ahead a post's last day can be. */
export const POST_DAYS_AHEAD = 180;

const slots = new Set<string>(AVAILABILITY_SLOTS);

/** `today` is the Philippine date the post is made on. */
export const postSchema = (today: string) =>
  z
    .object({
      intent: z.enum(SERVICE_INTENTS, { error: "Choose one." }),
      categoryId: z.coerce.number().int().positive("Choose the kind of work."),
      title: z
        .string()
        .trim()
        .min(1, "Write a title.")
        .max(80, "Use 80 characters or fewer."),
      summary: z
        .string()
        .trim()
        .min(1, "Describe the work.")
        .max(500, "Use 500 characters or fewer."),
      /** One per line. */
      details: z
        .string()
        .transform((value) => [
          ...new Set(
            value
              .split("\n")
              .map((line) => line.trim())
              .filter(Boolean),
          ),
        ])
        .pipe(
          z
            .array(z.string().max(150, "Use 150 characters or fewer per line."))
            .max(10, "Use 10 lines or fewer."),
        ),
      barangay: z
        .string()
        .trim()
        .min(1, "Enter the barangay.")
        .max(100, "Use 100 characters or fewer."),
      deadline: z
        .string()
        .transform((value) => value || null)
        .pipe(
          z.iso
            .date("Choose a date.")
            .refine((day) => day >= today, "Choose today or a later date.")
            .refine(
              (day) => day <= addDays(today, POST_DAYS_AHEAD),
              `Choose a date within ${POST_DAYS_AHEAD} days.`,
            )
            .nullable(),
        ),
      priceAmount: pesoAmount,
      priceUnit: z.enum(BOOKING_PRICE_UNITS, { error: "Choose one." }),
      priceNote: z
        .string()
        .trim()
        .max(200, "Use 200 characters or fewer.")
        .transform((value) => value || null),
      availability: z
        .array(z.string())
        .refine((values) => values.every((value) => slots.has(value)), {
          message: "Pick from the times shown.",
        }),
    })
    .transform((data) => ({
      ...data,
      priceUnit:
        data.priceAmount === null ? ("negotiable" as const) : data.priceUnit,
      // Offers show the provider's own week instead.
      availability: data.intent === "need" ? data.availability : [],
    }));

export const helpOfferSchema = z.object({
  postId: z.uuid(),
  body: z
    .string()
    .trim()
    .min(1, "Write a short message.")
    .max(500, "Use 500 characters or fewer."),
});
