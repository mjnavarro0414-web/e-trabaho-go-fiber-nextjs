import "server-only";

import { and, eq, exists, inArray, ne, notExists } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import { booking, post, servicePost } from "@/db/schema";

/** The post a booking came from, if the booking is as described. */
const postOf = (bookingId: string, ...rest: Parameters<typeof and>) =>
  db
    .select({ id: booking.postId })
    .from(booking)
    .where(and(eq(booking.id, bookingId), ...rest));

/**
 * Takes a need off the board, for the same batch that accepts a booking made
 * from it. `acceptedAt` is what that batch sets, so nothing happens when the
 * booking couldn't be accepted.
 */
export const fillPost = (bookingId: string, acceptedAt: Date) =>
  db
    .update(post)
    .set({ status: "filled" })
    .where(
      and(
        eq(post.status, "open"),
        inArray(
          post.id,
          postOf(
            bookingId,
            eq(booking.status, "accepted"),
            eq(booking.acceptedAt, acceptedAt),
          ),
        ),
        exists(
          db
            .select({ id: servicePost.postId })
            .from(servicePost)
            .where(
              and(eq(servicePost.postId, post.id), eq(servicePost.intent, "need")),
            ),
        ),
      ),
    );

/**
 * Puts a need back on the board, for the same batch in which the provider
 * cancels. It stays filled while someone else is booked for it.
 */
export const unfillPost = (bookingId: string, providerId: string) => {
  const other = alias(booking, "other");
  return db
    .update(post)
    .set({ status: "open" })
    .where(
      and(
        eq(post.status, "filled"),
        inArray(
          post.id,
          postOf(
            bookingId,
            eq(booking.status, "cancelled"),
            eq(booking.providerId, providerId),
            eq(booking.cancelledBy, providerId),
          ),
        ),
        notExists(
          db
            .select({ id: other.id })
            .from(other)
            .where(
              and(
                eq(other.postId, post.id),
                ne(other.id, bookingId),
                inArray(other.status, ["accepted", "completed"]),
              ),
            ),
        ),
      ),
    );
};
