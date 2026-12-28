import "server-only";

import { and, asc, count, desc, eq, gte, isNull, lt, lte, sql, type SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import {
  booking,
  category,
  organization,
  post,
  profile,
  review,
  serviceProvider,
  user,
} from "@/db/schema";
import { addDays, shownStatus } from "@/features/services/format";
import type { ShownStatus } from "@/features/services/types";
import { CLIENT_DAYS_TO_FINISH } from "@/features/services/validation";

export const WEEKS_SHOWN = 8;
/** How long a request waits before it counts as stuck. */
export const DAYS_TO_ANSWER = 2;
/** Reviews this low, or lower, are worth a look. */
export const LOW_RATING = 2;
export const LOW_RATING_DAYS = 30;

/** Everything the admin overview shows. `today` is the Philippine date. */
export async function getSiteOverview(today: string) {
  const provider = alias(profile, "provider");
  const client = alias(profile, "client");
  const bookedOn = sql`(${booking.createdAt} at time zone 'Asia/Manila')::date`;
  // Better Auth keeps this one in UTC without a time zone.
  const joinedOn = sql`(${user.createdAt} at time zone 'UTC' at time zone 'Asia/Manila')::date`;
  const reviewedOn = sql`(${review.createdAt} at time zone 'Asia/Manila')::date`;
  const isStuck = and(
    eq(booking.status, "requested"),
    gte(booking.scheduledOn, today),
    lte(bookedOn, addDays(today, -DAYS_TO_ANSWER)),
  );

  /** The same as shownStatus(), for counting. */
  const shown = sql<ShownStatus>`case when ${booking.status} = 'requested' and ${booking.scheduledOn} < ${today} then 'expired' else ${booking.status} end`;

  /** Weeks back from today: 0 is the last seven days. */
  const weeksAgo = (day: SQL) => sql<number>`((${today}::date - ${day}) / 7)::int`;
  const firstDay = addDays(today, 1 - WEEKS_SHOWN * 7);
  const lowReviews = and(
    lte(review.rating, LOW_RATING),
    gte(reviewedOn, addDays(today, -LOW_RATING_DAYS)),
  );

  const [
    accounts,
    providers,
    openPosts,
    pendingOrganizations,
    lateJobs,
    stuck,
    joined,
    booked,
    statuses,
    low,
    latest,
  ] = await Promise.all([
    db.$count(user),
    db.$count(
      serviceProvider,
      and(eq(serviceProvider.isAvailable, true), isNull(serviceProvider.suspendedAt)),
    ),
    db.$count(
      post,
      and(
        eq(post.status, "open"),
        sql`(${post.deadline} is null or ${post.deadline} >= ${today})`,
      ),
    ),
    db.$count(organization, eq(organization.status, "pending")),
    // Accepted, but still not marked done after both sides could.
    db.$count(
      booking,
      and(
        eq(booking.status, "accepted"),
        lt(booking.scheduledOn, addDays(today, -CLIENT_DAYS_TO_FINISH)),
      ),
    ),
    db
      .select({
        id: booking.id,
        category: category.name,
        providerName: provider.displayName,
        clientName: client.displayName,
        scheduledOn: booking.scheduledOn,
        daysWaiting: sql<number>`(${today}::date - ${bookedOn})::int`,
        total: sql<number>`(count(*) over ())::int`,
      })
      .from(booking)
      .innerJoin(category, eq(category.id, booking.categoryId))
      .leftJoin(provider, eq(provider.userId, booking.providerId))
      .leftJoin(client, eq(client.userId, booking.clientId))
      .where(isStuck)
      .orderBy(asc(booking.createdAt))
      .limit(5),
    db
      .select({ week: weeksAgo(joinedOn), total: count() })
      .from(user)
      .where(gte(joinedOn, firstDay))
      .groupBy(sql`1`),
    db
      .select({ week: weeksAgo(bookedOn), total: count() })
      .from(booking)
      .where(gte(bookedOn, firstDay))
      .groupBy(sql`1`),
    db
      .select({ status: shown, total: count() })
      .from(booking)
      .groupBy(sql`1`),
    db
      .select({
        key: sql<string>`${review.bookingId} || ${review.author}`,
        author: review.author,
        rating: review.rating,
        comment: review.comment,
        category: category.name,
        providerName: provider.displayName,
        clientName: client.displayName,
        total: sql<number>`(count(*) over ())::int`,
      })
      .from(review)
      .innerJoin(booking, eq(booking.id, review.bookingId))
      .innerJoin(category, eq(category.id, booking.categoryId))
      .leftJoin(provider, eq(provider.userId, booking.providerId))
      .leftJoin(client, eq(client.userId, booking.clientId))
      .where(lowReviews)
      .orderBy(desc(review.createdAt))
      .limit(5),
    db
      .select({
        id: booking.id,
        status: booking.status,
        category: category.name,
        providerName: provider.displayName,
        clientName: client.displayName,
        scheduledOn: booking.scheduledOn,
        updatedAt: booking.updatedAt,
      })
      .from(booking)
      .innerJoin(category, eq(category.id, booking.categoryId))
      .leftJoin(provider, eq(provider.userId, booking.providerId))
      .leftJoin(client, eq(client.userId, booking.clientId))
      .orderBy(desc(booking.updatedAt))
      .limit(8),
  ]);

  /** Oldest week first, with a zero for weeks where nothing happened. */
  const byWeek = (rows: { week: number; total: number }[]) =>
    Array.from({ length: WEEKS_SHOWN }, (_, i) => {
      const week = WEEKS_SHOWN - 1 - i;
      return {
        from: addDays(today, -week * 7 - 6),
        to: addDays(today, -week * 7),
        total: rows.find((row) => row.week === week)?.total ?? 0,
      };
    });

  const bookings: Record<ShownStatus, number> = {
    requested: 0,
    accepted: 0,
    completed: 0,
    declined: 0,
    cancelled: 0,
    expired: 0,
    no_show: 0,
  };
  for (const { status, total } of statuses) bookings[status] = total;

  return {
    accounts,
    providers,
    openPosts,
    pendingOrganizations,
    lateJobs,
    stuckTotal: stuck[0]?.total ?? 0,
    stuck,
    lowTotal: low[0]?.total ?? 0,
    low,
    joinedByWeek: byWeek(joined),
    bookedByWeek: byWeek(booked),
    bookings,
    latest: latest.map((item) => ({ ...item, status: shownStatus(item, today) })),
  };
}

export type SiteOverview = Awaited<ReturnType<typeof getSiteOverview>>;
