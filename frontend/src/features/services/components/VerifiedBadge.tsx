import { getT } from "@/lib/i18n/server";
import { BadgeCheck } from "lucide-react";

export async function VerifiedBadge() {
  const t = await getT();
  return (
    <span className="inline-flex shrink-0 items-center gap-1 bg-[var(--art-leaf)] px-2 py-1 font-mono text-xs uppercase">
      <BadgeCheck size={14} aria-hidden="true" /> {t("Verified")}
    </span>
  );
}
