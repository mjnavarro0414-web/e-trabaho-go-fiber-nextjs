import "server-only";

import { and, asc, eq, notExists, or, type Column } from "drizzle-orm";

import { db } from "@/db";
import { profile, userBlock } from "@/db/schema";

/** Either of them blocked the other. */
const between = (a: Column | string, b: Column | string) =>
  or(
    and(eq(userBlock.blockerId, a), eq(userBlock.blockedId, b)),
    and(eq(userBlock.blockerId, b), eq(userBlock.blockedId, a)),
  );

/** For lists: leaves out rows where either person blocked the other. */
export const notBlocked = (a: Column | string, b: Column | string) =>
  notExists(
    db
      .select({ blockerId: userBlock.blockerId })
      .from(userBlock)
      .where(between(a, b)),
  );

export type Block = { byMe: boolean };

/** Whether these two are blocked, and whose doing it is. Null when not. */
export async function getBlock(me: string, other: string): Promise<Block | null> {
  const rows = await db
    .select({ blockerId: userBlock.blockerId })
    .from(userBlock)
    .where(between(me, other));
  if (rows.length === 0) return null;
  return { byMe: rows.some((row) => row.blockerId === me) };
}

/** Everyone this person blocked, by name. */
export const getBlockedPeople = (userId: string) =>
  db
    .select({ userId: userBlock.blockedId, name: profile.displayName })
    .from(userBlock)
    .innerJoin(profile, eq(profile.userId, userBlock.blockedId))
    .where(eq(userBlock.blockerId, userId))
    .orderBy(asc(profile.displayName));
