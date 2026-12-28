import { z } from "zod";
import { AVAILABILITY_SLOTS } from "@/features/services/types";

const line = (missing: string, max = 100) =>
  z.string().trim().min(1, missing).max(max, `Use ${max} characters or fewer.`);

const contact = {
  barangay: line("Enter the barangay."),
  phone: z
    .string()
    .transform((value) => value.replace(/[\s().-]/g, ""))
    .pipe(
      z
        .string()
        .regex(
          /^(\+63|0)\d{8,10}$/,
          "Enter a Philippine number, like 0917 123 4567.",
        ),
    ),
};

const person = { displayName: line("Enter your name."), ...contact };

const categoryIds = z
  .array(z.coerce.number().int().positive())
  .max(50, "Pick fewer.")
  // The same one twice would break saving them.
  .transform((ids) => [...new Set(ids)]);

const noCategory = "Pick at least one kind of work.";

const slots = new Set<string>(AVAILABILITY_SLOTS);

/** What a service provider adds about their work, all optional. */
const providerDetails = {
  bio: z
    .string()
    .trim()
    .max(1000, "Use 1,000 characters or fewer.")
    .transform((value) => value || null),
  yearsExperience: z
    .string()
    .trim()
    .transform((value) => (value === "" ? null : Number(value)))
    .pipe(
      z
        .number({ error: "Enter a whole number." })
        .int("Enter a whole number.")
        .min(0, "Enter 0 or more.")
        .max(80, "Enter 80 or less.")
        .nullable(),
    ),
  availability: z
    .array(z.string())
    .refine((values) => values.every((value) => slots.has(value)), {
      message: "Pick from the times shown.",
    }),
};

export const accountSetupSchema = z.discriminatedUnion(
  "type",
  [
    z
      .object({
        type: z.literal("personal"),
        offersServices: z.string().transform((value) => value === "on"),
        headline: z
          .string()
          .trim()
          .max(100, "Use 100 characters or fewer."),
        categoryIds,
        ...providerDetails,
        ...person,
      })
      .refine((data) => !data.offersServices || data.headline !== "", {
        path: ["headline"],
        message: "Say what work you do.",
      })
      .refine((data) => !data.offersServices || data.categoryIds.length > 0, {
        path: ["categoryIds"],
        message: noCategory,
      }),
    z.object({
      type: z.literal("company"),
      organizationName: line("Enter the company name."),
      ...person,
    }),
    z.object({
      type: z.literal("lgu"),
      organizationName: line("Enter the office name."),
      ...person,
    }),
  ],
  { error: "Choose an account type." },
);

/** Fixing a declined organization. What type it is can't change. */
export const organizationFixSchema = z.object({
  organizationId: z.uuid(),
  organizationName: line("Enter the name."),
  ...contact,
});

export const organizationReviewSchema = z.discriminatedUnion("decision", [
  z.object({ decision: z.literal("approved"), organizationId: z.uuid() }),
  z.object({
    decision: z.literal("declined"),
    organizationId: z.uuid(),
    reviewNote: line("Say what they need to fix.", 300),
  }),
]);

/** Editing the personal details every account has. */
export const profileSchema = z.object(person);

/** Creating or editing a service provider profile. */
export const providerSchema = z.object({
  headline: line("Say what work you do."),
  isAvailable: z.string().transform((value) => value === "on"),
  categoryIds: categoryIds.refine((ids) => ids.length > 0, noCategory),
  ...providerDetails,
});
