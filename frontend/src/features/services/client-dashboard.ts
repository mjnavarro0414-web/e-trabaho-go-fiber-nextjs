import "server-only";

import { getClientBookings } from "./client-bookings";
import { findProviders } from "./providers";
import { getReviewsAs } from "./reviews";

/** Everything the client's dashboard shows about the help they booked. */
export async function getClientWork(userId: string, today: string) {
  const [bookings, reviews, providers] = await Promise.all([
    getClientBookings(userId, today),
    getReviewsAs("client", userId),
    findProviders(userId, {}, 3),
  ]);
  return {
    // Loaded latest first; what's coming up reads better soonest first.
    bookings: bookings.reverse(),
    rating: reviews.average,
    reviewCount: reviews.total,
    reviews: reviews.latest.slice(0, 2),
    providers,
  };
}

export type ClientWork = Awaited<ReturnType<typeof getClientWork>>;
