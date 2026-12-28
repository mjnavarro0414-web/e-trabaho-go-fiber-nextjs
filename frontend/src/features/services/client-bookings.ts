import "server-only";

import { and, count, desc, eq } from "drizzle-orm";

import { db } from "@/db";
import { booking, category, profile, review } from "@/db/schema";

import { shownStatus } from "./format";

/**
 * What someone has booked as a client, latest date first. `today` is the
 * Philippine date.
 */
export async function getClientBookings(userId: string, today: string) {
  const rows = await db
    .select({
      id: booking.id,
      status: booking.status,
      cancelledBy: booking.cancelledBy,
      providerId: booking.providerId,
      providerName: profile.displayName,
      providerPhone: profile.phone,
      category: category.name,
      description: booking.description,
      barangay: booking.barangay,
      address: booking.address,
      scheduledOn: booking.scheduledOn,
      timeSlot: booking.timeSlot,
      priceAmount: booking.priceAmount,
      priceUnit: booking.priceUnit,
      /** What this client gave the provider, once reviewed. */
      ratingGiven: review.rating,
    })
    .from(booking)
    .innerJoin(category, eq(category.id, booking.categoryId))
    // The provider is emptied when they delete their account.
    .leftJoin(profile, eq(profile.userId, booking.providerId))
    .leftJoin(
      review,
      and(eq(review.bookingId, booking.id), eq(review.author, "client")),
    )
    .where(eq(booking.clientId, userId))
    .orderBy(desc(booking.scheduledOn), desc(booking.createdAt))
    .limit(100);

  // The number is only shared once the provider accepts.
  return rows.map(({ cancelledBy, ...row }) => ({
    ...row,
    status: shownStatus(row, today),
    cancelledByProvider: cancelledBy !== null && cancelledBy === row.providerId,
    providerPhone:
      row.status === "accepted" || row.status === "completed"
        ? row.providerPhone
        : null,
  }));
}

export type ClientBooking = Awaited<
  ReturnType<typeof getClientBookings>
>[number];

export async function countClientBookings(userId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(booking)
    .where(eq(booking.clientId, userId));
  return row?.total ?? 0;
}
