import Link from "next/link";
import { notFound } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { manilaToday } from "@/features/jobs/dates";
import { getOwnPost, getPublicPost } from "@/features/jobs/posts";
import { WeekView } from "@/features/profile/components/WeekView";
import { getBlock } from "@/features/safety/blocks";
import { ReportLink } from "@/features/safety/components/ReportLink";
import { BookingForm } from "@/features/services/components/BookingForm";
import { ReviewList } from "@/features/services/components/ReviewList";
import { VerifiedBadge } from "@/features/services/components/VerifiedBadge";
import { formatRating, plural } from "@/features/services/format";
import {
  getCategories,
  getProvider,
  getProviderCategories,
} from "@/features/services/providers";
import { getReviewsAs } from "@/features/services/reviews";
import { lastBookingDay } from "@/features/services/validation";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Service provider");

export default async function ProviderPage({
  params,
  searchParams,
}: PageProps<"/providers/[id]">) {
  const t = await getT();
  const { user } = await requireSession();
  const { id } = await params;
  const { post: postId } = await searchParams;
  const [provider, reviews, categories, kinds, { profile }, block] = await Promise.all([
    getProvider(id),
    getReviewsAs("provider", id),
    getCategories(),
    getProviderCategories(id),
    getAccount(user.id),
    getBlock(user.id, id),
  ]);
  if (!provider) notFound();
  const today = manilaToday();
  // Coming from the job board: their offer, or a need this client posted.
  const post =
    typeof postId === "string"
      ? ((await getOwnPost(postId, user.id)) ?? (await getPublicPost(postId)))
      : null;
  const isNeed = post?.intent === "need";
  const start =
    post && post.posterId === (isNeed ? user.id : provider.userId)
      ? {
          postId: post.id,
          categoryId: post.categoryId,
          description: isNeed ? post.summary : "",
        }
      : undefined;

  return (
    <>
      <Link
        href={routes.providers}
        className="font-mono text-xs font-medium text-ink-muted uppercase hover:text-ink"
      >
        <span aria-hidden="true">← </span>
        {t("Find help")}
      </Link>

      <div className="mt-8 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="min-w-0 lg:col-span-5">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <p className="font-medium break-words">{provider.name}</p>
            {provider.verifiedAt ? <VerifiedBadge /> : null}
          </div>
          <h1 className="display mt-4 text-[clamp(2.25rem,4vw,3rem)] break-words">
            {provider.headline}
          </h1>
          {provider.bio ? (
            <p className="mt-5 leading-relaxed break-words whitespace-pre-line text-ink-muted">
              {provider.bio}
            </p>
          ) : null}
          <dl className="mt-8 border-t border-line text-sm">
            {[
              ...(kinds.length > 0
                ? [[t("Kinds of work"), kinds.map(({ name }) => t(name)).join(", ")]]
                : []),
              [t("Barangay"), provider.barangay],
              [
                t("Experience"),
                provider.yearsExperience == null
                  ? t("Not given")
                  : plural(provider.yearsExperience, "year", t),
              ],
              [
                t("Rating"),
                formatRating(reviews.average, reviews.total, t) ?? t("No reviews yet"),
              ],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-6 border-b border-line py-3">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="min-w-0 text-right break-words">{value}</dd>
              </div>
            ))}
          </dl>

          <h2 className="label mt-10 mb-3 text-ink-muted">{t("Usually free")}</h2>
          <WeekView availability={provider.availability} />
          <p aria-hidden="true" className="mt-3 flex gap-5 text-xs text-ink-muted">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 bg-[var(--art-sun)]" /> {t("Morning")}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 bg-[var(--art-blue)]" /> {t("Afternoon")}
            </span>
          </p>

          {reviews.latest.length > 0 ? (
            <section className="mt-12">
              <h2 className="display text-[1.75rem]">{t("Reviews")}</h2>
              <ReviewList reviews={reviews.latest} />
            </section>
          ) : null}
          {provider.userId === user.id ? null : (
            <ReportLink from="provider" id={provider.userId} name={provider.name} className="mt-8" />
          )}
        </div>

        <section className="min-w-0 self-start border border-line p-6 sm:p-8 lg:col-span-7">
          <h2 className="display text-[1.75rem]">{t("Request a booking")}</h2>
          {provider.userId === user.id ? (
            <Closed href={routes.profileProvider} action={t("Edit your profile")}>
              {t("This is your own page, as clients see it. They fill in their request here.")}
            </Closed>
          ) : block?.byMe ? (
            <Closed href={routes.settings} action={t("Open settings")}>
              {t("You blocked {name}. You can unblock them in Settings.", { name: provider.name })}
            </Closed>
          ) : block || !provider.isAvailable ? (
            <Closed href={routes.providers} action={t("Find someone else")}>
              {t("{name} isn't taking work right now.", { name: provider.name })}
            </Closed>
          ) : !profile ? (
            <Closed href={routes.onboarding} action={t("Complete your profile")}>
              {t("Complete your profile before you book someone.")}
            </Closed>
          ) : (
            <>
              <p className="mt-2 mb-8 text-sm leading-relaxed text-ink-muted">
                {t("They can accept or decline. If they accept, you can both see each other's contact number. Not sure yet?")}{" "}
                <Link
                  href={`${routes.newMessage}?provider=${provider.userId}`}
                  className="text-ink underline underline-offset-4"
                >
                  {t("Ask a question first")}
                </Link>
                .
              </p>
              <BookingForm
                provider={{
                  userId: provider.userId,
                  availability: provider.availability,
                }}
                categories={categories}
                theirKinds={kinds.map((kind) => kind.id)}
                barangay={profile.barangay}
                firstDay={today}
                lastDay={lastBookingDay(today)}
                start={start}
              />
            </>
          )}
        </section>
      </div>
    </>
  );
}

function Closed({
  href,
  action,
  children,
}: {
  href: string;
  action: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <p className="mt-3 mb-6 leading-relaxed text-ink-muted">{children}</p>
      <Link href={href} className={buttonStyles({ variant: "secondary" })}>
        {action}
      </Link>
    </>
  );
}
