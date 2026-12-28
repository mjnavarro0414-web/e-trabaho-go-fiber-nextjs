import "server-only";

import type { Metadata } from "next";
import { cookies, headers } from "next/headers";
import { cache } from "react";

import { tl } from "./tl";
import { createT, isLanguage, LANGUAGE_COOKIE, type Language } from "./translate";

/**
 * What the person picked, or else what their browser asks for. Many phones here
 * are set to English, so the choice is also shown on every page.
 */
export const getLanguage = cache(async (): Promise<Language> => {
  const picked = (await cookies()).get(LANGUAGE_COOKIE)?.value;
  if (isLanguage(picked)) return picked;
  const wanted = (await headers()).get("accept-language") ?? "";
  return /^\s*(tl|fil)\b/i.test(wanted) ? "tl" : "en";
});

/** The Tagalog texts are only sent to people who read them. */
export const messagesFor = (language: Language) => (language === "tl" ? tl : null);

/** Translates in Server Components and server actions. */
export const getT = cache(async () => {
  const language = await getLanguage();
  return createT(language, messagesFor(language));
});

/** A page's `generateMetadata`, for titles that don't depend on the page's data. */
export const pageTitle = (title: string) => async (): Promise<Metadata> => ({
  title: (await getT())(title),
});
