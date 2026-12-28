import { z } from "zod";

import { REPORT_REASONS } from "./types";

export const reportSchema = z.object({
  reason: z.enum(REPORT_REASONS, { error: "Choose a reason." }),
  details: z
    .string()
    .trim()
    .min(1, "Say what happened.")
    .max(1000, "Use 1000 characters or fewer."),
  block: z.string().transform((value) => value === "on"),
});

export const handleReportSchema = z.object({
  reportId: z.uuid(),
  outcome: z.enum(["acted", "dismissed"]),
  adminNote: z
    .string()
    .trim()
    .max(500, "Use 500 characters or fewer.")
    .transform((value) => value || null),
});
