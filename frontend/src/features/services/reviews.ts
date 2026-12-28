import "server-only";

import { and, avg, count, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { booking, profile, review } from "@/db/schema";

/** Which side of a booking a review is about; the other side wrote it. */
type Side = "client" | "provider";

const sides = {
  client: { person: booking.clientId, writer: booking.providerId, author: "provider" },
  provider: { person: booking.providerId, writer: booking.clientId, author: "client" },
} as const;

/** Everyone's average rating as a client or provider, for joining to a list. */
export const ratingsAs = (side: Side) =>
  db
    .select({
      personId: sql<string>`${sides[side].person}`.as("person_id"),
      average: avg(review.rating).as("average"),
      total: count().as("total"),
    })
    .from(review)
    .innerJoin(booking, eq(booking.id, review.bookingId))
    .where(eq(review.author, sides[side].author))
    .groupBy(sides[side].person)
    .as("ratings");

/** What others said about someone as a client or provider, newest first. */
export async function getReviewsAs(side: Side, userId: string) {
  const { person, writer, author } = sides[side];
  const aboutThem = and(eq(person, userId), eq(review.author, author));
  const [[totals], latest] = await Promise.all([
    db
      .select({ average: avg(review.rating), total: count() })
      .from(review)
      .innerJoin(booking, eq(booking.id, review.bookingId))
      .where(aboutThem),
    db
      .select({
        bookingId: review.bookingId,
        rating: review.rating,
        comment: review.comment,
        writerName: profile.displayName,
      })
      .from(review)
      .innerJoin(booking, eq(booking.id, review.bookingId))
      // The writer is emptied when they delete their account.
      .leftJoin(profile, eq(profile.userId, writer))
      .where(aboutThem)
      .orderBy(desc(review.createdAt))
      .limit(5),
  ]);
  return {
    average: totals?.average ? Number(totals.average) : null,
    total: totals?.total ?? 0,
    latest,
  };
}
