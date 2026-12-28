/** Morning and afternoon of each day, Monday first: "mon_am" … "sun_pm". */
export const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;
export const AVAILABILITY_SLOTS = DAYS.flatMap((day) => [
  `${day}_am` as const,
  `${day}_pm` as const,
]);
export type AvailabilitySlot = (typeof AVAILABILITY_SLOTS)[number];

/** Company and LGU posts come later; they will add their own detail tables. */
export const POST_TYPES = ["service"] as const;
export type PostType = (typeof POST_TYPES)[number];

/**
 * "filled" is a need whose booking was accepted; its owner can open it again.
 * "removed" is an admin hiding a post; the row is kept as a record.
 */
export const POST_STATUSES = ["draft", "open", "filled", "closed", "removed"] as const;
export type PostStatus = (typeof POST_STATUSES)[number];

/** Whether the poster offers the work or needs it done. */
export const SERVICE_INTENTS = ["offer", "need"] as const;
export type ServiceIntent = (typeof SERVICE_INTENTS)[number];

export const PRICE_UNITS = ["job", "hour", "day", "load", "negotiable"] as const;
export type PriceUnit = (typeof PRICE_UNITS)[number];

/** A booking records an agreed price, so "negotiable" isn't an option. */
export const BOOKING_PRICE_UNITS = ["job", "hour", "day", "load"] as const;
export type BookingPriceUnit = (typeof BOOKING_PRICE_UNITS)[number];

export const TIME_SLOTS = ["morning", "afternoon", "all_day"] as const;
export type TimeSlot = (typeof TIME_SLOTS)[number];

/**
 * requested → accepted → completed, or declined by the provider, or
 * cancelled by either side before it's done. "no_show" is the client saying
 * the provider never came; it becomes completed if the provider says they did.
 */
export const BOOKING_STATUSES = [
  "requested",
  "accepted",
  "declined",
  "cancelled",
  "completed",
  "no_show",
] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** "expired" is never stored: it's a request whose day passed unanswered. */
export type ShownStatus = BookingStatus | "expired";

/** Who wrote a review. Each side reviews the other once per booking. */
export const REVIEW_AUTHORS = ["client", "provider"] as const;
export type ReviewAuthor = (typeof REVIEW_AUTHORS)[number];
