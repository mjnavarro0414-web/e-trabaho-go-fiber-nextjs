"use client";

import { useT } from "@/lib/i18n/client";
import { buttonStyles } from "@/styles/button-styles";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="display text-4xl">{t("Something went wrong")}</h1>
      <p className="text-sm text-ink-muted">{t("Try again in a moment.")}</p>
      <button type="button" onClick={reset} className={buttonStyles()}>
        {t("Try again")}
      </button>
    </main>
  );
}
