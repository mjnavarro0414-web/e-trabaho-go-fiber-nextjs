import Link from "next/link";

import { getAccount } from "@/features/accounts/account";
import { ProfileForm } from "@/features/profile/components/ProfileForm";
import { countClientBookings } from "@/features/services/client-bookings";
import { ReviewList } from "@/features/services/components/ReviewList";
import { getReviewsAs } from "@/features/services/reviews";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Your profile");

export default async function ClientProfilePage() {
  const t = await getT();
  const { user } = await requireSession();
  // The layout already sent anyone without a profile to setup.
  const { profile } = await getAccount(user.id);
  if (!profile) return null;
  const [bookings, reviews] = await Promise.all([
    countClientBookings(user.id),
    getReviewsAs("client", user.id),
  ]);

  return (
    <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
      <section className="lg:col-span-7">
        <h2 className="display text-[1.75rem]">{t("Your details")}</h2>
        <p className="mt-2 mb-6 text-sm leading-relaxed text-ink-muted">
          {t("Providers see your name and barangay when you message or book them.")}
        </p>
        <ProfileForm
          profile={{
            displayName: profile.displayName,
            barangay: profile.barangay,
            phone: profile.phone,
          }}
        />
      </section>

      <aside className="grid content-start gap-10 lg:col-span-5">
        <section>
          <h2 className="display text-[1.75rem]">{t("Hiring")}</h2>
          <dl className="mt-5 grid grid-cols-2 border-t border-l border-line">
            <Stat label={t("Bookings")} value={String(bookings)} />
            <Stat
              label={t("Rating from providers")}
              value={reviews.average?.toFixed(1)}
            />
          </dl>
          <div className="mt-6 border border-dashed border-line px-5 py-6 text-sm leading-relaxed text-ink-muted">
            <p>
              {t("Providers can review you after a job is done, and see your rating when you ask to book them. Payment is made directly to the provider, outside the site.")}
            </p>
            <Link
              href={routes.providers}
              className={buttonStyles({ variant: "secondary", size: "sm", className: "mt-4" })}
            >
              {t("Find a service provider")}
            </Link>
          </div>
        </section>
        {reviews.latest.length > 0 ? (
          <section>
            <h2 className="display text-[1.75rem]">{t("What providers said")}</h2>
            <ReviewList reviews={reviews.latest} />
          </section>
        ) : null}
      </aside>
    </div>
  );
}

function Stat({ label, value }: { label: string; value?: string }) {
  return (
    <div className="border-r border-b border-line px-4 py-4">
      <dt className="label text-ink-muted">{label}</dt>
      <dd className="mt-2 font-serif text-3xl font-light">{value ?? "—"}</dd>
    </div>
  );
}
