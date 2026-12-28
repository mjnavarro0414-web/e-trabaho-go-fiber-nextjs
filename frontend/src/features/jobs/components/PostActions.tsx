"use client";

import { useT } from "@/lib/i18n/client";
import { useState } from "react";
import { Check, Printer, Share2 } from "lucide-react";

const style =
  "inline-flex cursor-pointer items-center gap-2 py-2.5 font-mono text-xs font-medium text-ink-muted uppercase transition-colors hover:text-ink";

/** Opens the device's share menu, or copies the link where there is none. */
export function ShareButton({ title }: { title: string }) {
  const t = useT();
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // The share menu was closed, or the browser blocked the clipboard.
    }
  }

  return (
    <button type="button" onClick={share} className={style}>
      {copied ? (
        <Check aria-hidden="true" strokeWidth={1.5} className="size-4" />
      ) : (
        <Share2 aria-hidden="true" strokeWidth={1.5} className="size-4" />
      )}
      <span aria-live="polite">{copied ? t("Link copied") : t("Share")}</span>
    </button>
  );
}

export function PrintButton() {
  const t = useT();
  return (
    <button type="button" onClick={() => window.print()} className={style}>
      <Printer aria-hidden="true" strokeWidth={1.5} className="size-4" />
      {t("Print")}
    </button>
  );
}
