import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
  ne,
  or,
  sql,
} from "drizzle-orm";

import { db } from "@/db";
import {
  booking,
  category,
  post,
  profile,
  review,
  servicePost,
  serviceProviderCategory,
} from "@/db/schema";

import { addDays } from "./format";
import { getReviewsAs, ratingsAs } from "./reviews";
import { DAYS_TO_ANSWER_NO_SHOW } from "./validation";

/**
 * No-show reports the provider can still answer. Nothing else changes a
 * booking after the report, so `updatedAt` is when it was made.
 */
export const isOpenNoShow = (today: string) =>
  and(
    eq(booking.status, "no_show"),
    gte(
      sql`(${booking.updatedAt} at time zone 'Asia/Manila')::date`,
      addDays(today, -DAYS_TO_ANSWER_NO_SHOW),
    ),
  );

/**
 * Everything the service provider's dashboard shows about their work. `today`
 * is the Philippine date.
 */
export async function getProviderWork(userId: string, today: string) {
  const ratings = ratingsAs("client");
  const [bookings, [completed], reviews, toReview, offers, [kinds]] =
    await Promise.all([
      db
        .select({
          id: booking.id,
          status: booking.status,
          description: booking.description,
          category: category.name,
          clientName: profile.displayName,
          clientPhone: profile.phone,
          clientRating: ratings.average,
          clientReviewCount: ratings.total,
          barangay: booking.barangay,
          address: booking.address,
          scheduledOn: booking.scheduledOn,
          timeSlot: booking.timeSlot,
          priceAmount: booking.priceAmount,
          priceUnit: booking.priceUnit,
          updatedAt: booking.updatedAt,
        })
        .from(booking)
        .innerJoin(category, eq(category.id, booking.categoryId))
        // The client is emptied when they delete their account.
        .leftJoin(profile, eq(profile.userId, booking.clientId))
        .leftJoin(ratings, eq(ratings.personId, booking.clientId))
        .where(
          and(
            eq(booking.providerId, userId),
            or(
              eq(booking.status, "accepted"),
              // Unanswered requests expire once their day has passed.
              and(
                eq(booking.status, "requested"),
                gte(booking.scheduledOn, today),
              ),
              isOpenNoShow(today),
              // Jobs the client called off, so they don't just disappear.
              and(
                eq(booking.status, "cancelled"),
                isNotNull(booking.acceptedAt),
                or(isNull(booking.cancelledBy), ne(booking.cancelledBy, userId)),
                gte(booking.scheduledOn, today),
              ),
            ),
          ),
        )
        .orderBy(asc(booking.scheduledOn), asc(booking.createdAt)),
      db
        .select({ total: count() })
        .from(booking)
        .where(
          and(eq(booking.providerId, userId), eq(booking.status, "completed")),
        ),
      getReviewsAs("provider", userId),
      // Finished jobs whose client they haven't reviewed.
      db
        .select({
          id: booking.id,
          category: category.name,
          scheduledOn: booking.scheduledOn,
          clientName: profile.displayName,
        })
        .from(booking)
        .innerJoin(category, eq(category.id, booking.categoryId))
        .innerJoin(profile, eq(profile.userId, booking.clientId))
        .leftJoin(
          review,
          and(eq(review.bookingId, booking.id), eq(review.author, "provider")),
        )
        .where(
          and(
            eq(booking.providerId, userId),
            eq(booking.status, "completed"),
            isNull(review.bookingId),
          ),
        )
        .orderBy(desc(booking.completedAt))
        .limit(5),
      db
        .select({ total: count() })
        .from(post)
        .innerJoin(servicePost, eq(servicePost.postId, post.id))
        .where(
          and(
            eq(post.userId, userId),
            eq(post.status, "open"),
            eq(servicePost.intent, "offer"),
          ),
        ),
      db
        .select({ total: count() })
        .from(serviceProviderCategory)
        .where(eq(serviceProviderCategory.userId, userId)),
    ]);

  return {
    // The number is only shared while the job is theirs to do.
    bookings: bookings.map((item) => ({
      ...item,
      clientPhone: item.status === "accepted" ? item.clientPhone : null,
    })),
    completed: completed?.total ?? 0,
    rating: reviews.average,
    reviewCount: reviews.total,
    reviews: reviews.latest.slice(0, 2),
    toReview,
    hasKinds: (kinds?.total ?? 0) > 0,
    openOffers: offers[0]?.total ?? 0,
  };
}

export type ProviderWork = Awaited<ReturnType<typeof getProviderWork>>;
export type ProviderBooking = ProviderWork["bookings"][number];
