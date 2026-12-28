import { sql } from "drizzle-orm";
import {
  check,
  index,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import { REPORT_REASONS, REPORT_STATUSES } from "../../features/safety/types";
import { profile } from "./accounts";
import { user } from "./auth";
import { booking, conversation, post } from "./services";

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

/**
 * Someone who doesn't want to deal with someone else. It works in both
 * directions, but only the blocker knows and can undo it.
 */
export const userBlock = pgTable(
  "user_block",
  {
    blockerId: text("blocker_id")
      .notNull()
      .references(() => profile.userId, { onDelete: "cascade" }),
    blockedId: text("blocked_id")
      .notNull()
      .references(() => profile.userId, { onDelete: "cascade" }),
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.blockerId, table.blockedId] }),
    index("user_block_blocked_id_idx").on(table.blockedId),
    check("user_block_two_people_check", sql`${table.blockerId} <> ${table.blockedId}`),
  ],
);

/**
 * One person telling the admins about another. Emptied rather than deleted
 * with an account, so admins keep the record.
 */
export const report = pgTable(
  "report",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reporterId: text("reporter_id").references(() => user.id, {
      onDelete: "set null",
    }),
    reportedId: text("reported_id").references(() => user.id, {
      onDelete: "set null",
    }),
    reason: text("reason", { enum: REPORT_REASONS }).notNull(),
    details: text("details").notNull(),
    /** Where it came from: at most one, none for a provider's page. */
    conversationId: uuid("conversation_id").references(() => conversation.id, {
      onDelete: "set null",
    }),
    postId: uuid("post_id").references(() => post.id, { onDelete: "set null" }),
    bookingId: uuid("booking_id").references(() => booking.id, {
      onDelete: "set null",
    }),
    status: text("status", { enum: REPORT_STATUSES }).notNull().default("open"),
    handledBy: text("handled_by").references(() => user.id, {
      onDelete: "set null",
    }),
    handledAt: timestamp("handled_at", { withTimezone: true }),
    /** For other admins; the people involved never see it. */
    adminNote: text("admin_note"),
    createdAt,
  },
  (table) => [
    index("report_status_created_at_idx").on(table.status, table.createdAt),
    index("report_reported_id_idx").on(table.reportedId),
    check("report_two_people_check", sql`${table.reporterId} <> ${table.reportedId}`),
  ],
);
