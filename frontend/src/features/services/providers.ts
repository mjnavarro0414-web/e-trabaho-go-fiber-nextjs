import "server-only";

import {
  and,
  arrayOverlaps,
  asc,
  eq,
  exists,
  ilike,
  inArray,
  isNull,
  ne,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import {
  category,
  profile,
  review,
  serviceProvider,
  serviceProviderCategory,
  user,
} from "@/db/schema";

import { manilaToday } from "@/features/jobs/dates";
import { notBlocked } from "@/features/safety/blocks";

import { slotOf } from "./days";
import type { ProviderFilters } from "./provider-filters";
import { ratingsAs } from "./reviews";
import { categoriesFor } from "./search-words";

// Never select `phone` here: clients see it only after a request is accepted.
const publicColumns = {
  userId: serviceProvider.userId,
  name: profile.displayName,
  barangay: profile.barangay,
  headline: serviceProvider.headline,
  bio: serviceProvider.bio,
  yearsExperience: serviceProvider.yearsExperience,
  isAvailable: serviceProvider.isAvailable,
  availability: serviceProvider.availability,
  verifiedAt: serviceProvider.verifiedAt,
};

/** Kinds of work the provider in the outer query picked. */
const theirCategories = (...conditions: (SQL | undefined)[]) =>
  db
    .select({ name: category.name })
    .from(serviceProviderCategory)
    .innerJoin(category, eq(category.id, serviceProviderCategory.categoryId))
    .where(
      and(
        eq(serviceProviderCategory.userId, serviceProvider.userId),
        ...conditions,
      ),
    );

/** Suspended accounts can't be booked, whatever their service profile says. */
const notBanned = sql`${user.banned} is not true`;

/** Taking work, and someone this person could book. */
const isBookableBy = (viewerId: string) =>
  and(
    eq(serviceProvider.isAvailable, true),
    isNull(serviceProvider.suspendedAt),
    notBanned,
    ne(serviceProvider.userId, viewerId),
    notBlocked(serviceProvider.userId, viewerId),
  );

/** Barangays are typed by hand, so capitals and spaces around them don't count. */
const barangayKey = sql<string>`lower(trim(${profile.barangay}))`;

/** How many average reviews everyone starts with when they're ranked. */
const HEAD_START = 5;
/** What counts as average until anyone has been reviewed. */
const USUAL_RATING = 4;

export const PROVIDERS_SHOWN = 60;

/**
 * Providers taking work, best first, without the person looking.
 *
 * Everyone is ranked as if they also had a few average reviews, so one perfect
 * review doesn't beat many good ones, and someone new comes before someone
 * with bad reviews. Ties are shuffled once a day, so nobody is always last.
 */
export async function findProviders(
  viewerId: string,
  { query = "", kind, barangay, day }: ProviderFilters = {},
  limit = PROVIDERS_SHOWN,
) {
  const ratings = ratingsAs("provider");
  const siteAverage = sql`(select coalesce(avg(${review.rating}), ${USUAL_RATING}::numeric) from ${review} where ${review.author} = 'client')`;
  const total = sql`coalesce(${ratings.total}, 0)`;
  const score = sql`(coalesce(${ratings.average}, 0) * ${total} + ${siteAverage} * ${HEAD_START}::int) / (${total} + ${HEAD_START}::int)`;

  const slugs = categoriesFor(query);
  const pattern = `%${query.replace(/[\\%_]/g, "\\$&")}%`;
  return db
    .select({
      ...publicColumns,
      rating: ratings.average,
      reviewCount: ratings.total,
    })
    .from(serviceProvider)
    .innerJoin(profile, eq(profile.userId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .leftJoin(ratings, eq(ratings.personId, serviceProvider.userId))
    .where(
      and(
        isBookableBy(viewerId),
        kind ? exists(theirCategories(eq(category.id, kind))) : undefined,
        barangay ? sql`${barangayKey} = lower(trim(${barangay}))` : undefined,
        day
          ? arrayOverlaps(serviceProvider.availability, [
              slotOf(day, "am"),
              slotOf(day, "pm"),
            ])
          : undefined,
        query
          ? or(
              ilike(serviceProvider.headline, pattern),
              ilike(serviceProvider.bio, pattern),
              ilike(profile.displayName, pattern),
              ilike(profile.barangay, pattern),
              exists(
                theirCategories(
                  or(
                    ilike(category.name, pattern),
                    slugs.length > 0 ? inArray(category.slug, slugs) : undefined,
                  ),
                ),
              ),
            )
          : undefined,
      ),
    )
    .orderBy(
      // Rounded, so equal scores tie whatever the order of the arithmetic.
      sql`round(${score}, 6) desc`,
      sql`${total} desc`,
      sql`md5(${serviceProvider.userId} || ${manilaToday()}::text)`,
    )
    .limit(limit);
}

/** The barangays of everyone `findProviders` could list, each once. */
export async function getProviderBarangays(viewerId: string) {
  const rows = await db
    .selectDistinctOn([barangayKey], { name: sql<string>`trim(${profile.barangay})` })
    .from(serviceProvider)
    .innerJoin(profile, eq(profile.userId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .where(isBookableBy(viewerId))
    .orderBy(barangayKey, profile.barangay);
  return rows.map(({ name }) => name);
}

/** One provider as clients see them, or null when missing or suspended. */
export const getProvider = cache(async (userId: string) => {
  const [found] = await db
    .select(publicColumns)
    .from(serviceProvider)
    .innerJoin(profile, eq(profile.userId, serviceProvider.userId))
    .innerJoin(user, eq(user.id, serviceProvider.userId))
    .where(
      and(
        eq(serviceProvider.userId, userId),
        isNull(serviceProvider.suspendedAt),
        notBanned,
      ),
    )
    .limit(1);
  return found ?? null;
});

/** The kinds of work one provider does. */
export const getProviderCategories = (userId: string) =>
  db
    .select({ id: category.id, name: category.name })
    .from(serviceProviderCategory)
    .innerJoin(category, eq(category.id, serviceProviderCategory.categoryId))
    .where(eq(serviceProviderCategory.userId, userId))
    .orderBy(asc(category.sortOrder), asc(category.name));

/** The kinds of work a client can choose from. */
export const getCategories = () =>
  db
    .select({ id: category.id, name: category.name })
    .from(category)
    .where(eq(category.isActive, true))
    .orderBy(asc(category.sortOrder), asc(category.name));
