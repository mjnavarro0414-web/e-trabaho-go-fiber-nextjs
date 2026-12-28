import { Fragment, createElement, type ReactNode } from "react";

/** "tl" is Tagalog. English is the text in the code itself. */
export const LANGUAGES = ["en", "tl"] as const;
export type Language = (typeof LANGUAGES)[number];

export const languageNames: Record<Language, string> = {
  en: "English",
  tl: "Tagalog",
};

export const LANGUAGE_COOKIE = "language";

export const isLanguage = (value: unknown): value is Language =>
  LANGUAGES.some((language) => language === value);

/** English text → its translation. `null` keeps the English. */
export type Messages = Readonly<Record<string, string>>;

type Values = Record<string, string | number>;

export type T = {
  /** Gives the text in the reader's language and fills in each "{name}". */
  (text: string, values?: Values): string;
  /** The same, for sentences that hold links or other elements. */
  rich: (text: string, values: Record<string, ReactNode>) => ReactNode;
  language: Language;
};

const PLACEHOLDER = /\{(\w+)\}/g;

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Finds the translation of a sentence whose values are already filled in, such
 * as "Use 100 characters or fewer." from a form check on the server.
 */
function findFilled(messages: Messages, text: string) {
  for (const [english, translation] of Object.entries(messages)) {
    if (!/\{(n|limit)\}/.test(english) || /\{(?!(n|limit)\})/.test(english)) continue;
    const pattern = english
      .split(PLACEHOLDER)
      .map((part, index) => (index % 2 ? `(?<${part}>[\\d,.]+)` : escapeRegExp(part)))
      .join("");
    const groups = new RegExp(`^${pattern}$`).exec(text)?.groups;
    if (groups)
      return translation.replace(PLACEHOLDER, (whole, name: string) => groups[name] ?? whole);
  }
  return undefined;
}

export function createT(language: Language, messages: Messages | null): T {
  const find = (text: string) =>
    messages === null
      ? text
      : (messages[text] ?? (/\d/.test(text) ? findFilled(messages, text) : undefined) ?? text);

  const t = (text: string, values?: Values) =>
    values
      ? find(text).replace(PLACEHOLDER, (whole, name: string) =>
          name in values ? String(values[name]) : whole,
        )
      : find(text);

  const rich = (text: string, values: Record<string, ReactNode>) =>
    find(text)
      .split(PLACEHOLDER)
      .map((part, index) =>
        createElement(Fragment, { key: index }, index % 2 ? values[part] : part),
      );

  return Object.assign(t, { rich, language });
}

/**
 * Marks English text that is stored first and translated where it's shown, so
 * the tests know it needs a translation.
 */
export const say = (text: string) => text;

/** For the admin area and anything else that stays in English. */
export const english = createT("en", null);
