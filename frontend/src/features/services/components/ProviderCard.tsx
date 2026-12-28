import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";

import { formatRating, plural } from "../format";
import type { findProviders } from "../providers";
import { VerifiedBadge } from "./VerifiedBadge";

/** One service provider in the list. The whole card opens their page. */
export async function ProviderCard({
  provider,
}: {
  provider: Awaited<ReturnType<typeof findProviders>>[number];
}) {
  const t = await getT();
  return (
    <li className="job-card group relative flex min-w-0 flex-col p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0 text-sm">
          <p className="font-medium break-words">{provider.name}</p>
          <p className="break-words text-ink-muted">{provider.barangay}</p>
        </div>
        {provider.verifiedAt ? <VerifiedBadge /> : null}
      </div>
      <h2 className="display mt-6 mb-8 text-[1.75rem] break-words">
        <Link
          href={`${routes.providers}/${provider.userId}`}
          className="outline-none after:absolute after:inset-0"
        >
          {provider.headline}
        </Link>
      </h2>
      <div className="mt-auto flex items-center justify-between gap-4 border-t border-line pt-4 text-sm text-ink-muted">
        <p>
          {formatRating(provider.rating, provider.reviewCount, t) ??
            t("No reviews yet")}
          {provider.yearsExperience
            ? ` · ${t("{years} of experience", { years: plural(provider.yearsExperience, "year", t) })}`
            : ""}
        </p>
        <ArrowUpRight
          aria-hidden="true"
          strokeWidth={1.5}
          className="size-4 shrink-0 text-ink"
        />
      </div>
    </li>
  );
}
