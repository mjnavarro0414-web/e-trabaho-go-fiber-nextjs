import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  smallint,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

import {
  AVAILABILITY_SLOTS,
  BOOKING_PRICE_UNITS,
  BOOKING_STATUSES,
  POST_STATUSES,
  POST_TYPES,
  PRICE_UNITS,
  REVIEW_AUTHORS,
  SERVICE_INTENTS,
  TIME_SLOTS,
} from "../../features/services/types";
import { profile, serviceProvider } from "./accounts";
import { user } from "./auth";

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

/** Only the known slots, so a typo can't hide someone from a search. */
const slotsCheck = (column: string) =>
  sql.raw(
    `${column} <@ ARRAY[${AVAILABILITY_SLOTS.map((slot) => `'${slot}'`).join(",")}]::text[]`,
  );

/** Kinds of work, one list for the whole site, managed by admins. */
export const category = pgTable("category", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  /** Key of the icon the site shows for it. */
  icon: text("icon"),
  sortOrder: integer("sort_order").notNull().default(0),
  /** Hidden from new posts when off; old posts keep it. */
  isActive: boolean("is_active").notNull().default(true),
});

/** What a service provider does. */
export const serviceProviderCategory = pgTable(
  "service_provider_category",
  {
    userId: text("user_id")
      .notNull()
      .references(() => serviceProvider.userId, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => category.id),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.categoryId] }),
    index("service_provider_category_category_id_idx").on(table.categoryId),
  ],
);

/**
 * What every post shares: what the job board lists and searches. Each type
 * keeps its own details in another table.
 */
export const post = pgTable(
  "post",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type", { enum: POST_TYPES }).notNull(),
    userId: text("user_id")
      .notNull()
      .references(() => profile.userId, { onDelete: "cascade" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => category.id),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    barangay: text("barangay").notNull(),
    /** A landmark or spot, like "Public market". */
    place: text("place"),
    status: text("status", { enum: POST_STATUSES }).notNull().default("draft"),
    /** Last day, in Philippine time. Optional for service posts. */
    deadline: date("deadline"),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("post_status_published_at_idx").on(table.status, table.publishedAt),
    index("post_category_id_idx").on(table.categoryId),
    index("post_user_id_idx").on(table.userId),
  ],
);

/**
 * A service offered or needed. Offers show the provider's own week, so only
 * needs fill in `availability`.
 */
export const servicePost = pgTable(
  "service_post",
  {
    postId: uuid("post_id")
      .primaryKey()
      .references(() => post.id, { onDelete: "cascade" }),
    intent: text("intent", { enum: SERVICE_INTENTS }).notNull(),
    priceUnit: text("price_unit", { enum: PRICE_UNITS }).notNull(),
    priceAmount: numeric("price_amount", { precision: 10, scale: 2 }),
    priceNote: text("price_note"),
    availability: text("availability").array().notNull().default(sql`'{}'`),
    details: text("details").array().notNull().default(sql`'{}'`),
  },
  (table) => [
    check("service_post_price_amount_check", sql`${table.priceAmount} >= 0`),
    check("service_post_availability_check", slotsCheck("availability")),
  ],
);

/** Messages between a client and a provider, about one post or none. */
export const conversation = pgTable(
  "conversation",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: text("client_id")
      .notNull()
      .references(() => profile.userId, { onDelete: "cascade" }),
    providerId: text("provider_id")
      .notNull()
      .references(() => serviceProvider.userId, { onDelete: "cascade" }),
    postId: uuid("post_id").references(() => post.id, { onDelete: "set null" }),
    lastMessageAt: timestamp("last_message_at", { withTimezone: true }),
    createdAt,
  },
  (table) => [
    // One thread per pair and post; "no post" counts as one post.
    unique("conversation_client_provider_post_key")
      .on(table.clientId, table.providerId, table.postId)
      .nullsNotDistinct(),
    index("conversation_provider_id_idx").on(table.providerId),
    check(
      "conversation_two_people_check",
      sql`${table.clientId} <> ${table.providerId}`,
    ),
  ],
);

export const message = pgTable(
  "message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversation.id, { onDelete: "cascade" }),
    senderId: text("sender_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    readAt: timestamp("read_at", { withTimezone: true }),
    createdAt,
  },
  (table) => [
    index("message_conversation_id_created_at_idx").on(
      table.conversationId,
      table.createdAt,
    ),
  ],
);

/**
 * Work a client and a provider agreed on. The people are emptied rather than
 * deleted with their account, so the other side keeps its reviews.
 */
export const booking = pgTable(
  "booking",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clientId: text("client_id").references(() => profile.userId, {
      onDelete: "set null",
    }),
    providerId: text("provider_id").references(() => serviceProvider.userId, {
      onDelete: "set null",
    }),
    conversationId: uuid("conversation_id").references(() => conversation.id, {
      onDelete: "set null",
    }),
    postId: uuid("post_id").references(() => post.id, { onDelete: "set null" }),
    categoryId: integer("category_id")
      .notNull()
      .references(() => category.id),
    /** What was agreed, in the client's words. */
    description: text("description").notNull(),
    barangay: text("barangay").notNull(),
    address: text("address"),
    scheduledOn: date("scheduled_on").notNull(),
    timeSlot: text("time_slot", { enum: TIME_SLOTS }).notNull(),
    priceAmount: numeric("price_amount", { precision: 10, scale: 2 }),
    priceUnit: text("price_unit", { enum: BOOKING_PRICE_UNITS }),
    status: text("status", { enum: BOOKING_STATUSES })
      .notNull()
      .default("requested"),
    cancelledBy: text("cancelled_by").references(() => user.id, {
      onDelete: "set null",
    }),
    cancelReason: text("cancel_reason"),
    acceptedAt: timestamp("accepted_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("booking_client_id_status_idx").on(table.clientId, table.status),
    index("booking_provider_id_status_idx").on(table.providerId, table.status),
    // One open request or job per client, provider, day and time. The action
    // checks first for a friendly message; this stops two requests sent at
    // once from both getting in.
    uniqueIndex("booking_open_slot_key")
      .on(table.clientId, table.providerId, table.scheduledOn, table.timeSlot)
      .where(sql`${table.status} in ('requested', 'accepted')`),
    check(
      "booking_two_people_check",
      sql`${table.clientId} <> ${table.providerId}`,
    ),
    check("booking_price_amount_check", sql`${table.priceAmount} >= 0`),
  ],
);

/**
 * One review from each side of a completed booking. Who wrote it and who it's
 * about come from the booking, so a review can't name anyone else.
 */
export const review = pgTable(
  "review",
  {
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => booking.id, { onDelete: "cascade" }),
    author: text("author", { enum: REVIEW_AUTHORS }).notNull(),
    rating: smallint("rating").notNull(),
    comment: text("comment"),
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.bookingId, table.author] }),
    check("review_rating_check", sql`${table.rating} between 1 and 5`),
  ],
);
