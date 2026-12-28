import { count, desc, eq, gte, ilike, and, or } from "drizzle-orm";
import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";

import { reviewProviderAction } from "@/actions/providers";
import { ConfirmAction } from "@/components/ui/ConfirmAction";
import { db } from "@/db";
import { booking, profile, serviceProvider, user } from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { VerifiedBadge } from "@/features/services/components/VerifiedBadge";
import { formatRating, plural } from "@/features/services/format";
import { ratingsAs } from "@/features/services/reviews";
import { requirePermission } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const metadata: Metadata = { title: "Service providers" };

const LIMIT = 50;

export default async function AdminProvidersPage({
  searchParams,
}: PageProps<"/admin/providers">) {
  const session = await requirePermission({ provider: ["review"] });
  const { q } = await searchParams;
  const query = typeof q === "string" ? q.trim().slice(0, 100) : "";
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;

  const ratings = ratingsAs("provider");
  const jobs = db
    .select({ providerId: booking.providerId, total: count().as("total") })
    .from(booking)
    .where(
      or(
        eq(booking.status, "accepted"),
        and(
          eq(booking.status, "requested"),
          gte(booking.scheduledOn, manilaToday()),
        ),
      ),
    )
    .groupBy(booking.providerId)
    .as("jobs");
  const missed = db
    .select({ providerId: booking.providerId, total: count().as("total") })
    .from(booking)
    .where(eq(booking.status, "no_show"))
    .groupBy(booking.providerId)
    .as("missed");
  const providers = await db
    .select({
      userId: serviceProvider.userId,
      name: profile.displayName,
      email: user.email,
      phone: profile.phone,
      barangay: profile.barangay,
      headline: serviceProvider.headline,
      verifiedAt: serviceProvider.verifiedAt,
      suspendedAt: serviceProvider.suspendedAt,
      createdAt: serviceProvider.createdAt,
      rating: ratings.average,
      reviewCount: ratings.total,
      openJobs: jobs.total,
      noShows: missed.total,
    })
    .from(serviceProvider)
    .innerJoin(profile, eq(profile.userId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .leftJoin(ratings, eq(ratings.personId, serviceProvider.userId))
    .leftJoin(jobs, eq(jobs.providerId, serviceProvider.userId))
    .leftJoin(missed, eq(missed.providerId, serviceProvider.userId))
    .where(
      and(
        query
          ? or(
              ilike(profile.displayName, pattern),
              ilike(user.email, pattern),
              ilike(serviceProvider.headline, pattern),
              ilike(profile.barangay, pattern),
            )
          : undefined,
      ),
    )
    .orderBy(desc(serviceProvider.createdAt))
    .limit(LIMIT);

  return (
    <>
      <h1 className="display text-4xl">Service providers</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
        Give the Verified badge once you&apos;ve checked who someone is.
        Suspending hides a person and their offers from clients. Newest first,
        up to {LIMIT} at a time.
      </p>
      <Form
        action={routes.adminProviders}
        role="search"
        className="mt-8 mb-10 flex max-w-xl gap-3"
      >
        <label htmlFor="q" className="sr-only">
          Search by name, email, work or barangay
        </label>
        <input
          key={query}
          id="q"
          name="q"
          type="search"
          maxLength={100}
          defaultValue={query}
          placeholder="Name, email, work or barangay"
          className="h-11 min-w-0 flex-1 border border-line bg-surface px-3.5 text-sm outline-none placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20"
        />
        <button type="submit" className={buttonStyles({ variant: "secondary" })}>
          Search
        </button>
      </Form>

      {providers.length === 0 ? (
        <p className="border-y border-line py-10 text-center text-sm text-ink-muted">
          {query ? "Nobody matches that search." : "No service providers yet."}
        </p>
      ) : (
        <ul className="border-t border-line">
          {providers.map((item) => {
            const shared = { action: reviewProviderAction, about: item.name };
            const jobsNote = item.openJobs
              ? ` They have ${plural(item.openJobs, "open booking")}, which stay as they are.`
              : "";
            return (
              <li
                key={item.userId}
                className="grid gap-6 border-b border-line py-6 md:grid-cols-[1fr_18rem]"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-serif text-2xl font-light break-words">
                      {item.suspendedAt ? (
                        item.name
                      ) : (
                        <Link
                          href={`${routes.providers}/${item.userId}`}
                          className="underline decoration-line underline-offset-4 hover:decoration-ink"
                        >
                          {item.name}
                        </Link>
                      )}
                    </h2>
                    {item.verifiedAt ? <VerifiedBadge /> : null}
                    {item.suspendedAt ? (
                      <span className="bg-danger-soft px-2 py-1 font-mono text-xs text-danger uppercase">
                        Suspended
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-2 break-words">{item.headline}</p>
                  <p className="mt-2 text-sm leading-relaxed break-words text-ink-muted">
                    {item.email}, {item.phone}, {item.barangay}
                    <br />
                    {formatRating(item.rating, item.reviewCount) ?? "No reviews yet"} ·{" "}
                    {item.noShows ? `${plural(item.noShows, "no-show")} · ` : ""}
                    Joined {formatDate(item.createdAt)}
                  </p>
                </div>
                {item.userId === session.user.id ? (
                  <p className="text-sm text-ink-muted">
                    This is you. Someone else has to review you.
                  </p>
                ) : (
                  <div className="flex flex-wrap content-start items-start gap-3">
                    {item.verifiedAt ? (
                      <ConfirmAction
                        {...shared}
                        key="unverify"
                        values={{ providerId: item.userId, decision: "unverify" }}
                        label="Remove badge"
                        question="Take away their Verified badge?"
                        confirm="Yes, remove it"
                        dismiss="Keep it"
                      />
                    ) : (
                      <ConfirmAction
                        {...shared}
                        key="verify"
                        values={{ providerId: item.userId, decision: "verify" }}
                        variant="primary"
                        label="Verify"
                        question="Have you checked who they are? Clients will see the badge."
                        confirm="Yes, verify"
                        dismiss="Not yet"
                      />
                    )}
                    {item.suspendedAt ? (
                      <ConfirmAction
                        {...shared}
                        key="restore"
                        values={{ providerId: item.userId, decision: "restore" }}
                        label="Restore"
                        question="Let clients find and book them again?"
                        confirm="Yes, restore"
                        dismiss="Not yet"
                      />
                    ) : (
                      <ConfirmAction
                        {...shared}
                        key="suspend"
                        values={{ providerId: item.userId, decision: "suspend" }}
                        label="Suspend"
                        question={`Hide them and their offers from clients?${jobsNote}`}
                        confirm="Yes, suspend"
                        dismiss="Keep them"
                      />
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
