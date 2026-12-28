import { BadgeCheck } from "lucide-react";

import { Notice } from "@/components/ui/Notice";
import { getAccount } from "@/features/accounts/account";
import { ProviderForm } from "@/features/profile/components/ProviderForm";
import { WeekView } from "@/features/profile/components/WeekView";
import {
  getCategories,
  getProviderCategories,
} from "@/features/services/providers";
import { plural } from "@/features/services/format";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";

export const instant = false;

export const generateMetadata = pageTitle("Service provider profile");

export default async function ProviderProfilePage() {
  const t = await getT();
  const { user } = await requireSession();
  const { profile, provider } = await getAccount(user.id);
  if (!profile) return null;
  const [categories, chosen] = await Promise.all([
    getCategories(),
    getProviderCategories(user.id),
  ]);

  if (!provider)
    return (
      <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
        <section className="lg:col-span-7">
          <h2 className="display text-[1.75rem]">{t("Offer your services")}</h2>
          <p className="mt-2 mb-8 text-sm leading-relaxed text-ink-muted">
            {t("Post offers on the job board and get booked by people nearby. You can still hire others with the same account.")}
          </p>
          <ProviderForm provider={null} categories={categories} />
        </section>
        <aside className="lg:col-span-5">
          <ol className="border-t border-line text-sm leading-relaxed">
            {[
              [t("Tell clients what you do"), t("A short headline and your usual free times.")],
              [t("Post your offers"), t("Set your price per job, hour, day or load.")],
              [t("Accept bookings"), t("Clients see your number only after you accept.")],
              [t("Get reviewed"), t("Clients rate you after the work is done.")],
            ].map(([title, text], i) => (
              <li key={title} className="grid grid-cols-[2.5rem_1fr] border-b border-line py-4">
                <span className="font-mono text-xs text-ink-subtle">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-medium">{title}</span>
                  <span className="text-ink-muted">{text}</span>
                </span>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    );

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
      <section className="lg:col-span-7">
        {provider.suspendedAt ? (
          <div className="mb-8">
            <Notice tone="error">
              {t("An admin has suspended your service profile. You and your offers are hidden from clients.")}
            </Notice>
          </div>
        ) : null}
        <h2 className="display text-[1.75rem]">{t("Your service profile")}</h2>
        <p className="mt-2 mb-8 text-sm leading-relaxed text-ink-muted">
          {t("Shown on every offer you post.")}
        </p>
        <ProviderForm
          key={provider.updatedAt.toISOString()}
          categories={categories}
          provider={{
            headline: provider.headline,
            bio: provider.bio,
            yearsExperience: provider.yearsExperience,
            isAvailable: provider.isAvailable,
            availability: provider.availability,
            categoryIds: chosen.map(({ id }) => id),
          }}
        />
      </section>

      <aside className="lg:col-span-5">
        <p className="label mb-3 text-ink-muted">{t("How clients see you")}</p>
        <article className="border border-line">
          <div className="border-b border-line p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <p className="font-medium break-words">{profile.displayName}</p>
                <p className="text-sm text-ink-muted">{t("Barangay {barangay}", { barangay: profile.barangay })}</p>
              </div>
              {provider.verifiedAt ? (
                <span className="inline-flex shrink-0 items-center gap-1 bg-[var(--art-leaf)] px-2 py-1 font-mono text-xs uppercase">
                  <BadgeCheck size={14} aria-hidden="true" /> {t("Verified")}
                </span>
              ) : null}
            </div>
            <p className="mt-4 font-serif text-2xl leading-tight font-light break-words">
              {provider.headline}
            </p>
            {provider.bio ? (
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-ink-muted">
                {provider.bio}
              </p>
            ) : null}
          </div>
          <dl className="grid grid-cols-2 border-b border-line text-sm">
            <div className="border-r border-line p-4">
              <dt className="label text-ink-muted">{t("Experience")}</dt>
              <dd className="mt-1">
                {provider.yearsExperience == null
                  ? t("Not given")
                  : plural(provider.yearsExperience, "year", t)}
              </dd>
            </div>
            <div className="p-4">
              <dt className="label text-ink-muted">{t("Status")}</dt>
              <dd className="mt-1 flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={
                    provider.isAvailable
                      ? "size-2 rounded-full bg-[#3f8f4f]"
                      : "size-2 rounded-full bg-ink-subtle"
                  }
                />
                {provider.isAvailable ? t("Taking work") : t("Not taking work")}
              </dd>
            </div>
          </dl>
          <div className="p-5">
            <p className="label mb-3 text-ink-muted">{t("Usually free")}</p>
            <WeekView availability={provider.availability} />
            <p aria-hidden="true" className="mt-3 flex gap-5 text-xs text-ink-muted">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 bg-[var(--art-sun)]" /> {t("Morning")}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 bg-[var(--art-blue)]" /> {t("Afternoon")}
              </span>
            </p>
          </div>
        </article>
        <p className="mt-4 text-xs leading-relaxed text-ink-subtle">
          {t("The Verified badge is optional and given by an admin. You don't need it to offer services.")}
        </p>
      </aside>
    </div>
  );
}
