import { describe, expect, it } from "vitest";

import { db } from "@/db";
import { category } from "@/db/schema";
import { formatDay } from "@/features/jobs/dates";
import { matchesPost } from "@/features/jobs/match";
import { bookingMessage } from "@/features/services/booking-emails";
import { formatPrice, formatRating, plural } from "@/features/services/format";
import { noticeEmail, verificationEmail } from "@/lib/authentication/email";
import { tl } from "@/lib/i18n/tl";
import { createT, english } from "@/lib/i18n/translate";

import { findPlainText, findTexts } from "./tagalog-texts";

const t = createT("tl", tl);
const names = (text: string) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort();

describe("the Tagalog texts", () => {
  const texts = findTexts();
  // Numbers inside a sentence are matched by a pattern: "Use {n} characters or fewer."
  const has = (text: string) => text in tl || t(text) !== text;

  it("cover everything people see", async () => {
    expect(texts.size).toBeGreaterThan(800);
    expect([...texts].filter(([text]) => !has(text)).map(([text, file]) => `${file}: ${text}`)).toEqual([]);
    expect(findPlainText().filter((text) => !/Neon|Resend|Have I Been Pwned|Cloudflare|National Privacy/.test(text))).toEqual([]);
    const kinds = await db.select({ name: category.name }).from(category);
    expect(kinds.length).toBeGreaterThan(0);
    expect(kinds.filter(({ name }) => !(name in tl))).toEqual([]);
  });

  it("aren't left behind when an English text goes away", async () => {
    const kinds = new Set((await db.select({ name: category.name }).from(category)).map(({ name }) => name));
    expect(Object.keys(tl).filter((text) => !texts.has(text) && !kinds.has(text))).toEqual([]);
  });

  it("fill in the same names as the English", () => {
    for (const [text, translation] of Object.entries(tl)) {
      expect(names(translation), text).toEqual(names(text));
      expect(translation.trim(), text).not.toBe("");
    }
  });
});

describe("translating", () => {
  it("fills in values, and keeps text it doesn't know", () => {
    expect(t("Hello, {name}", { name: "{email} $& Ana" })).toBe("Kumusta, {email} $& Ana");
    expect(t("Ana's own words")).toBe("Ana's own words");
    expect(english("Hello, {name}", { name: "Ana" })).toBe("Hello, Ana");
  });

  it("understands messages that already have a number in them", () => {
    expect(t("Use 1,000 characters or fewer.")).toBe("Hanggang 1,000 karakter lang.");
    expect(t("Choose a date within 180 days.")).toBe("Pumili ng petsa sa loob ng 180 araw.");
    expect(t("Too many attempts. Try again in 5 minutes.")).toBe(
      "Masyadong maraming subok. Subukan ulit pagkalipas ng 5 minuto.",
    );
  });

  it("covers dates, prices and ratings", () => {
    expect(formatDay("2027-01-15", t)).toBe("Enero 15, 2027");
    expect(formatDay("2027-01-15")).toBe("January 15, 2027");
    expect(formatPrice("700", "day", t)).toBe("₱700 kada araw");
    expect(formatPrice("700", "day")).toBe("₱700 per day");
    expect(formatRating("4.66", 9, t)).toBe("4.7 mula sa 9 review");
    expect(plural(2, "year", t)).toBe("2 taon");
  });

  it("lets people search with the Tagalog name of the work", () => {
    const post = {
      intent: "need" as const, title: "Help", posterName: "Ana", barangay: "Poblacion",
      summary: "Soon", category: "Tutoring", categorySlug: "tutoring",
    };
    expect(matchesPost(post, { intent: "all", query: "Pagtuturo" })).toBe(true);
    expect(matchesPost(post, { intent: "all", query: "Pagluluto" })).toBe(false);
  });
});

describe("emails", () => {
  it("tell the other person in both languages", () => {
    const about = {
      clientName: "Ana <b>", providerName: "Ben", category: "Plumbing",
      when: "January 15, 2027, morning", barangay: "Poblacion", need: null,
    };
    const email = noticeEmail({
      to: "ben@example.test",
      path: "/dashboard",
      write: (language) => bookingMessage("requested", about, language),
    });
    expect(email.subject).toBe("Ana <b> wants to book you / Gusto kang i-book ni Ana <b>");
    expect(email.text).toContain("Plumbing, January 15");
    expect(email.text).toContain("Tubero, January 15");
    expect(email.html).toContain("Gusto kang i-book ni Ana &lt;b&gt;");
    expect(email.html).not.toContain("<b>");
  });

  it("are in the reader's language when they asked for it", () => {
    const email = verificationEmail({ to: "a@example.test", name: "Ana", url: "https://example.test/x?a=1&b=2", t });
    expect(email.subject).toBe("Kumpirmahin ang email mo para sa E-Trabaho");
    expect(email.html).toContain('<html lang="tl">');
    expect(email.text).toContain("https://example.test/x?a=1&b=2");
  });
});
