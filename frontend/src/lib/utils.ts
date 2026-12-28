export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

import { english, type T } from "./i18n/translate";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const dateTimeFormatter = new Intl.DateTimeFormat("en", {
  dateStyle: "medium",
  timeStyle: "short",
});

export const formatDate = (value: Date | string) =>
  dateFormatter.format(new Date(value));
export const formatDateTime = (value: Date | string, t: T = english) =>
  inTagalog(dateTimeFormatter.format(new Date(value)), t);

const months: Record<string, string> = {
  January: "Enero", February: "Pebrero", March: "Marso", April: "Abril",
  May: "Mayo", June: "Hunyo", July: "Hulyo", August: "Agosto",
  September: "Setyembre", October: "Oktubre", November: "Nobyembre",
  December: "Disyembre",
  Jan: "Ene", Feb: "Peb", Mar: "Mar", Apr: "Abr", Jun: "Hun", Jul: "Hul",
  Aug: "Ago", Sep: "Set", Oct: "Okt", Nov: "Nob", Dec: "Dis",
  Monday: "Lunes", Tuesday: "Martes", Wednesday: "Miyerkules",
  Thursday: "Huwebes", Friday: "Biyernes", Saturday: "Sabado", Sunday: "Linggo",
  Mon: "Lun", Tue: "Mar", Wed: "Miy", Thu: "Huw", Fri: "Biy", Sat: "Sab",
  Sun: "Lin",
};

/**
 * Puts the names in an English date in Tagalog. Not every phone knows Tagalog
 * dates, and the server and the browser have to agree.
 */
export const inTagalog = (date: string, t: T) =>
  t.language === "tl"
    ? date.replace(/[A-Z][a-z]+/g, (name) => months[name] ?? name)
    : date;

/** "Chrome on Windows" style label for a session's user agent. */
export function describeUserAgent(
  userAgent: string | null | undefined,
  t: T = english,
) {
  if (!userAgent) return t("Unknown device");
  const browser =
    /Edg\//.test(userAgent) ? "Edge"
    : /OPR\//.test(userAgent) ? "Opera"
    : /Firefox\//.test(userAgent) ? "Firefox"
    : /Chrome\//.test(userAgent) ? "Chrome"
    : /Safari\//.test(userAgent) ? "Safari"
    : t("Browser");
  const os =
    /Windows/.test(userAgent) ? "Windows"
    : /iPhone|iPad/.test(userAgent) ? "iOS"
    : /Android/.test(userAgent) ? "Android"
    : /Mac OS X/.test(userAgent) ? "macOS"
    : /Linux/.test(userAgent) ? "Linux"
    : t("an unknown system");
  return t("{browser} on {system}", { browser, system: os });
}
