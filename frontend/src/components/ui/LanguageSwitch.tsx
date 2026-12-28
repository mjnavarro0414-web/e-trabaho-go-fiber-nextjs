"use client";

import { useFormStatus } from "react-dom";

import { setLanguageAction } from "@/actions/language";
import { useT } from "@/lib/i18n/client";
import { languageNames } from "@/lib/i18n/translate";
import { cn } from "@/lib/utils";

/** Changes to the other language. It's named in that language, for people who can't read this one. */
export function LanguageSwitch({ className }: { className?: string }) {
  const other = useT().language === "en" ? "tl" : "en";
  return (
    <form action={setLanguageAction}>
      <input type="hidden" name="language" value={other} />
      <Switch language={other} className={className} />
    </form>
  );
}

function Switch({ language, className }: { language: "en" | "tl"; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      lang={language}
      disabled={pending}
      aria-label={language === "tl" ? "Basahin sa Tagalog" : "Read in English"}
      className={cn(
        "cursor-pointer py-2.5 font-mono text-xs font-medium text-ink-muted uppercase transition-colors hover:text-ink disabled:opacity-60",
        className,
      )}
    >
      {languageNames[language]}
    </button>
  );
}
