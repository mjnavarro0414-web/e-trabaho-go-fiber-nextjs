import Form from "next/form";
import Link from "next/link";

import { Select } from "@/components/ui/Select";
import { dayLabels } from "@/features/services/days";
import { ProviderCard } from "@/features/services/components/ProviderCard";
import { plural } from "@/features/services/format";
import { readProviderFilters } from "@/features/services/provider-filters";
import {
  findProviders,
  getCategories,
  getProviderBarangays,
  PROVIDERS_SHOWN,
} from "@/features/services/providers";
import { DAYS } from "@/features/services/types";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Find help");

export default async function ProvidersPage({
  searchParams,
}: PageProps<"/providers">) {
  const t = await getT();
  const { user } = await requireSession();
  const filters = readProviderFilters(await searchParams);
  const { query = "", kind, barangay, day } = filters;
  const [providers, kinds, barangays] = await Promise.all([
    findProviders(user.id, filters),
    getCategories(),
    getProviderBarangays(user.id),
  ]);
  const isFiltered = Object.values(filters).some((value) => value !== undefined);
  // A bookmarked barangay may have nobody left; it still shows as chosen.
  const chosenBarangay = barangay
    ? (barangays.find((name) => name.toLowerCase() === barangay.toLowerCase()) ??
      barangay)
    : "";
  const places =
    chosenBarangay && !barangays.includes(chosenBarangay)
      ? [...barangays, chosenBarangay]
      : barangays;

  return (
    <>
      <h1 className="display text-4xl">{t("Find help")}</h1>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-ink-muted">
        {t("People taking work right now. Pick one, tell them what you need, and wait for their answer.")}
      </p>
      <Form action={routes.providers} role="search" className="mt-8 grid gap-5">
        <div className="flex max-w-xl gap-3">
          <label htmlFor="q" className="sr-only">
            {t("Search by work, name or barangay")}
          </label>
          <input
            key={query}
            id="q"
            name="q"
            type="search"
            maxLength={100}
            defaultValue={query}
            placeholder={t("Work, name or barangay")}
            className="h-11 min-w-0 flex-1 border border-line bg-surface px-3.5 text-sm outline-none placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20"
          />
          <button type="submit" className={buttonStyles()}>
            {t("Search")}
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {/* Keyed, so they follow the address when it changes. */}
          <Select key={`kind-${kind}`} label={t("Kind of work")} name="kind" defaultValue={kind ?? ""}>
            <option value="">{t("Any kind")}</option>
            {kinds.map(({ id, name }) => (
              <option key={id} value={id}>
                {t(name)}
              </option>
            ))}
          </Select>
          <Select
            key={`barangay-${chosenBarangay}`}
            label={t("Barangay")}
            name="barangay"
            defaultValue={chosenBarangay}
          >
            <option value="">{t("Any barangay")}</option>
            {places.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
          <Select key={`day-${day}`} label={t("Usually free on")} name="day" defaultValue={day ?? ""}>
            <option value="">{t("Any day")}</option>
            {DAYS.map((name) => (
              <option key={name} value={name}>
                {t(dayLabels[name].long)}
              </option>
            ))}
          </Select>
        </div>
      </Form>

      <div className="mt-6 flex min-h-11 flex-wrap items-center gap-x-6 text-sm text-ink-muted">
        <p role="status">
          {providers.length === PROVIDERS_SHOWN
            ? t("The first {n} service providers. Search or filter to see others.", {
                n: PROVIDERS_SHOWN,
              })
            : plural(providers.length, "service provider", t)}
        </p>
        {isFiltered ? (
          <Link
            href={routes.providers}
            className="py-2 underline underline-offset-4 hover:text-ink"
          >
            {t("Clear search and filters")}
          </Link>
        ) : null}
      </div>

      {providers.length > 0 ? (
        <ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {providers.map((provider) => (
            <ProviderCard key={provider.userId} provider={provider} />
          ))}
        </ul>
      ) : (
        <div className="mt-4 border border-dashed border-line px-6 py-10 text-ink-muted">
          <p className="max-w-md leading-relaxed">
            {isFiltered
              ? t("Nobody matches all of that. Try fewer filters, or post what you need and let service providers come to you.")
              : t("No other service providers are taking work yet.")}
          </p>
          {isFiltered ? (
            <Link
              href={routes.newPost}
              className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-4" })}
            >
              {t("Post what you need")}
            </Link>
          ) : null}
        </div>
      )}
    </>
  );
}
