import "server-only";

import { and, eq, gt } from "drizzle-orm";

import { db } from "@/db";
import { session } from "@/db/schema";

const isActive = (userId: string) =>
  and(eq(session.userId, userId), gt(session.expiresAt, new Date()));

/**
 * The devices someone is signed in on. Better Auth's own list refuses anyone
 * who signed in more than a day ago, because it includes the session tokens.
 * This leaves them out, so Settings works however long ago that was.
 */
export const getOwnSessions = (userId: string) =>
  db
    .select({
      id: session.id,
      userAgent: session.userAgent,
      ipAddress: session.ipAddress,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
    })
    .from(session)
    .where(isActive(userId));

/** The token behind one of someone's own sessions, for signing it out. Keep it on the server. */
export async function findOwnSessionToken(userId: string, sessionId: string) {
  const [found] = await db
    .select({ token: session.token })
    .from(session)
    .where(and(isActive(userId), eq(session.id, sessionId)))
    .limit(1);
  return found?.token ?? null;
}
