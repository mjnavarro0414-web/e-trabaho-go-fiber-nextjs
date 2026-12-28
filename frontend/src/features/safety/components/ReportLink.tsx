import Link from "next/link";

import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** A quiet link to report or block whoever is behind something. */
export async function ReportLink({
  from,
  id,
  name,
  className,
}: {
  from: "provider" | "post" | "conversation" | "booking";
  id: string;
  /** Who it is about, for screen readers. */
  name: string;
  className?: string;
}) {
  const t = await getT();
  return (
    <Link
      href={`${routes.report}?${from}=${id}`}
      aria-label={t("Report or block {name}", { name })}
      className={cn(
        "inline-block py-1 text-xs text-ink-muted underline underline-offset-4 hover:text-ink",
        className,
      )}
    >
      {t("Report or block")}
    </Link>
  );
}
