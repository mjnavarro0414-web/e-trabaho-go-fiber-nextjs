import { say } from "@/lib/i18n/translate";
/** App name and description: used in emails, the auth pages and page titles. */
export const siteConfig = {
  name: "E-Trabaho",
  description:
    say("Find and book local services in one place."),
} as const;
