"use server";

import { cookies } from "next/headers";

import { isLanguage, LANGUAGE_COOKIE } from "@/lib/i18n/translate";

/** Remembers the language on this device. Setting a cookie redraws the page. */
export async function setLanguageAction(formData: FormData): Promise<void> {
  const language = formData.get("language");
  if (!isLanguage(language)) return;
  (await cookies()).set(LANGUAGE_COOKIE, language, {
    maxAge: 60 * 60 * 24 * 365,
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}
