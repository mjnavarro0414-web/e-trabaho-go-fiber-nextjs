import "server-only";

import { and, desc, eq, inArray, isNotNull, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import { booking, category, profile, review } from "@/db/schema";

export const JOBS_PER_PAGE = 20;

/**
 * Jobs a service provider accepted that are over, latest date first. `page`
 * starts at 1.
 */
export async function getPastJobs(userId: string, page: number) {
  const received = alias(review, "received");
  const given = alias(review, "given");
  const rows = await db
    .select({
      id: booking.id,
      status: booking.status,
      cancelledBy: booking.cancelledBy,
      clientName: profile.displayName,
      category: category.name,
      description: booking.description,
      barangay: booking.barangay,
      scheduledOn: booking.scheduledOn,
      timeSlot: booking.timeSlot,
      priceAmount: booking.priceAmount,
      priceUnit: booking.priceUnit,
      /** What the client gave them, and what they gave the client. */
      ratingReceived: received.rating,
      commentReceived: received.comment,
      ratingGiven: given.rating,
    })
    .from(booking)
    .innerJoin(category, eq(category.id, booking.categoryId))
    // The client is emptied when they delete their account.
    .leftJoin(profile, eq(profile.userId, booking.clientId))
    .leftJoin(
      received,
      and(eq(received.bookingId, booking.id), eq(received.author, "client")),
    )
    .leftJoin(
      given,
      and(eq(given.bookingId, booking.id), eq(given.author, "provider")),
    )
    .where(
      and(
        eq(booking.providerId, userId),
        or(
          inArray(booking.status, ["completed", "no_show"]),
          // Requests called off before an answer were never their jobs.
          and(eq(booking.status, "cancelled"), isNotNull(booking.acceptedAt)),
        ),
      ),
    )
    .orderBy(desc(booking.scheduledOn), desc(booking.createdAt), desc(booking.id))
    // One more than a page, to know whether there is another.
    .limit(JOBS_PER_PAGE + 1)
    .offset((page - 1) * JOBS_PER_PAGE);

  return {
    hasMore: rows.length > JOBS_PER_PAGE,
    jobs: rows.slice(0, JOBS_PER_PAGE).map(({ cancelledBy, ...job }) => ({
      ...job,
      cancelledByMe: cancelledBy === userId,
    })),
  };
}

export type PastJob = Awaited<ReturnType<typeof getPastJobs>>["jobs"][number];
