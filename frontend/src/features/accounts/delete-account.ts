import "server-only";

import { and, eq, exists, gte, inArray, notExists, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";

import { db } from "@/db";
import {
  booking,
  organization,
  organizationMember,
  post,
  review,
  serviceProvider,
  user,
  verification,
} from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { bookingEmail } from "@/features/services/booking-emails";
import { unfillPost } from "@/features/services/filled-posts";
import { DEFAULT_ROLE, parseRoles } from "@/lib/authentication/permissions";

/** Stands in for what a client wrote, which may say who they are or where they live. */
export const REMOVED_DESCRIPTION = "Details removed with the client's account.";

/** Why someone can't delete their own account, or null when they can. */
export async function whyNotDelete(person: {
  id: string;
  role?: string | null;
}): Promise<"staff" | "suspended" | null> {
  if (parseRoles(person.role).some((role) => role !== DEFAULT_ROLE)) return "staff";
  const [provider] = await db
    .select({ suspendedAt: serviceProvider.suspendedAt })
    .from(serviceProvider)
    .where(eq(serviceProvider.userId, person.id));
  // Otherwise deleting and signing up again would undo the suspension.
  return provider?.suspendedAt ? "suspended" : null;
}

/**
 * Deletes an account in one transaction. The database's own rules remove the
 * profile, posts, conversations and sessions, and empty the person's side of
 * reports; what those rules can't do is here. Returns the
 * emails that tell others about called-off bookings.
 */
export async function deleteAccount(userId: string) {
  const stillAhead = gte(booking.scheduledOn, manilaToday());
  const open = await db
    .select({
      id: booking.id,
      status: booking.status,
      clientId: booking.clientId,
    })
    .from(booking)
    .where(
      and(
        or(eq(booking.clientId, userId), eq(booking.providerId, userId)),
        inArray(booking.status, ["requested", "accepted"]),
        stillAhead,
      ),
    );

  // Written first: afterwards the bookings no longer say who this was.
  const emails = await Promise.all(
    open.map(({ id, status, clientId }) =>
      bookingEmail(
        id,
        clientId === userId
          ? "cancelledByClient"
          : status === "accepted"
            ? "cancelledByProvider"
            : "declined",
      ),
    ),
  );

  const mine = or(eq(booking.clientId, userId), eq(booking.providerId, userId));
  const member = alias(organizationMember, "member");
  const memberOf = (person: ReturnType<typeof eq>) =>
    db
      .select({ id: member.userId })
      .from(member)
      .where(and(eq(member.organizationId, organization.id), person));

  await db.batch([
    db
      .update(booking)
      .set({ status: "declined" })
      .where(
        and(eq(booking.providerId, userId), eq(booking.status, "requested"), stillAhead),
      ),
    db
      .update(booking)
      .set({ status: "cancelled", cancelledBy: userId })
      .where(and(mine, inArray(booking.status, ["requested", "accepted"]), stillAhead)),
    // Needs this provider was booked for go back on the job board.
    ...open
      .filter(({ status, clientId }) => status === "accepted" && clientId !== userId)
      .map(({ id }) => unfillPost(id, userId)),
    db
      .update(booking)
      .set({
        description: REMOVED_DESCRIPTION,
        address: null,
        // Unchanged: it says how long a no-show report can be answered.
        updatedAt: sql`${booking.updatedAt}`,
      })
      .where(eq(booking.clientId, userId)),
    // What others wrote about them. The rating stays, without a name.
    db
      .update(review)
      .set({ comment: null })
      .where(
        exists(
          db
            .select({ id: booking.id })
            .from(booking)
            .where(
              and(
                eq(booking.id, review.bookingId),
                or(
                  and(eq(booking.providerId, userId), eq(review.author, "client")),
                  and(eq(booking.clientId, userId), eq(review.author, "provider")),
                ),
              ),
            ),
        ),
      ),
    // Emptied here rather than by the foreign keys: Postgres checks a row again
    // when it changes twice in one transaction, and would refuse the deletion
    // while another of its links still points at something already gone.
    db
      .update(booking)
      .set({
        clientId: sql`nullif(${booking.clientId}, ${userId})`,
        providerId: sql`nullif(${booking.providerId}, ${userId})`,
        cancelledBy: sql`nullif(${booking.cancelledBy}, ${userId})`,
        conversationId: null,
        postId: sql`case when ${booking.postId} in (${db
          .select({ id: post.id })
          .from(post)
          .where(eq(post.userId, userId))}) then null else ${booking.postId} end`,
        updatedAt: sql`${booking.updatedAt}`,
      })
      .where(mine),
    // A company or office nobody else can act for.
    db
      .delete(organization)
      .where(
        and(
          exists(memberOf(eq(member.userId, userId))),
          notExists(memberOf(sql`${member.userId} <> ${userId}`)),
        ),
      ),
    // Unused password reset links.
    db.delete(verification).where(eq(verification.value, userId)),
    db.delete(user).where(eq(user.id, userId)),
  ]);

  return emails.filter((email) => email !== null);
}
