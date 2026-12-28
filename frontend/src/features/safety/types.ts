import { say } from "@/lib/i18n/translate";
export const REPORT_REASONS = [
  "scam",
  "harassment",
  "unsafe",
  "fake",
  "spam",
  "other",
] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export const reportReasons: Record<ReportReason, string> = {
  scam: say("Scam, or a problem with payment"),
  harassment: say("Rude, threatening or harassing"),
  unsafe: say("Unsafe or dangerous"),
  fake: say("Fake profile or false information"),
  spam: say("Spam"),
  other: say("Something else"),
};

/** "acted" and "dismissed" are how an admin closed it. */
export const REPORT_STATUSES = ["open", "acted", "dismissed"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const reportStatuses: Record<ReportStatus, string> = {
  open: "Open",
  acted: "Action taken",
  dismissed: "No action needed",
};
