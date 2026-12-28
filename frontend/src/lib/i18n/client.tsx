"use client";

import { createContext, useContext, useMemo } from "react";

import { createT, english, type Language, type Messages, type T } from "./translate";

const LanguageContext = createContext<T>(english);

/** Gives Client Components the reader's language. */
export function LanguageProvider({
  language,
  messages,
  children,
}: {
  language: Language;
  messages: Messages | null;
  children: React.ReactNode;
}) {
  const t = useMemo(() => createT(language, messages), [language, messages]);
  return <LanguageContext value={t}>{children}</LanguageContext>;
}

/** Translates in Client Components. */
export const useT = () => useContext(LanguageContext);
