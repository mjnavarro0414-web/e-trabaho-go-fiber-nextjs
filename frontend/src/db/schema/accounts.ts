import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

import {
  ORGANIZATION_ROLES,
  ORGANIZATION_STATUSES,
  ORGANIZATION_TYPES,
} from "../../features/accounts/types";
import { AVAILABILITY_SLOTS } from "../../features/services/types";
import { user } from "./auth";

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();
const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

/**
 * The person behind a login. Anyone with a profile can hire and apply, so
 * "client" is not stored anywhere. Kept out of Better Auth's user table, whose
 * columns belong to its CLI.
 */
export const profile = pgTable("profile", {
  userId: text("user_id")
    .primaryKey()
    .references(() => user.id, { onDelete: "cascade" }),
  displayName: text("display_name").notNull(),
  phone: text("phone").notNull(),
  barangay: text("barangay").notNull(),
  createdAt,
  updatedAt,
});

/**
 * Having a row here is what makes someone a service provider. They can still
 * hire other people through their profile.
 */
export const serviceProvider = pgTable(
  "service_provider",
  {
    userId: text("user_id")
      .primaryKey()
      .references(() => profile.userId, { onDelete: "cascade" }),
    /** The work they do, in a few words. */
    headline: text("headline").notNull(),
    bio: text("bio"),
    yearsExperience: integer("years_experience"),
    /** Taking new work. Off hides them from searches but keeps their posts. */
    isAvailable: boolean("is_available").notNull().default(true),
    /** Their usual free times, like "mon_am", shown on all their offers. */
    availability: text("availability").array().notNull().default(sql`'{}'`),
    /** The optional "Verified" badge: set by an admin, never required. */
    verifiedAt: timestamp("verified_at", { withTimezone: true }),
    verifiedBy: text("verified_by").references(() => user.id, {
      onDelete: "set null",
    }),
    /** Set by an admin; hides them and their offers. */
    suspendedAt: timestamp("suspended_at", { withTimezone: true }),
    createdAt,
    updatedAt,
  },
  (table) => [
    check(
      "service_provider_availability_check",
      sql.raw(
        `availability <@ ARRAY[${AVAILABILITY_SLOTS.map((slot) => `'${slot}'`).join(",")}]::text[]`,
      ),
    ),
    check(
      "service_provider_years_experience_check",
      sql`${table.yearsExperience} >= 0`,
    ),
  ],
);

/**
 * A company or LGU office. Posts belong to it rather than to a login, so they
 * survive staff changes. It may post only while its status is "approved".
 */
export const organization = pgTable(
  "organization",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    type: text("type", { enum: ORGANIZATION_TYPES }).notNull(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    barangay: text("barangay").notNull(),
    address: text("address"),
    email: text("email"),
    status: text("status", { enum: ORGANIZATION_STATUSES })
      .notNull()
      .default("pending"),
    /** Why it was declined, shown to its members. */
    reviewNote: text("review_note"),
    reviewedBy: text("reviewed_by").references(() => user.id, {
      onDelete: "set null",
    }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdBy: text("created_by").references(() => user.id, {
      onDelete: "set null",
    }),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("organization_status_idx").on(table.status, table.updatedAt),
  ],
);

/** Who can act for an organization. */
export const organizationMember = pgTable(
  "organization_member",
  {
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organization.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text("role", { enum: ORGANIZATION_ROLES }).notNull(),
    createdAt,
  },
  (table) => [
    primaryKey({ columns: [table.organizationId, table.userId] }),
    index("organization_member_user_id_idx").on(table.userId),
  ],
);
