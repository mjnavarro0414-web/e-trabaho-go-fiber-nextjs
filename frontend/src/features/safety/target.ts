import "server-only";

import { and, eq, or } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";

import { db } from "@/db";
import { booking, profile } from "@/db/schema";
import { getPublicPost } from "@/features/jobs/posts";
import { getThread } from "@/features/messages/messages";
import { getProvider } from "@/features/services/providers";

/** The ways to point at someone: from their page, or something you share. */
export const TARGET_KEYS = ["provider", "post", "conversation", "booking"] as const;
export type TargetKey = (typeof TARGET_KEYS)[number];
export type TargetRef = Partial<Record<TargetKey, string>>;

type Target = {
  personId: string;
  name: string;
  conversationId?: string;
  postId?: string;
  bookingId?: string;
};

/**
 * Who someone wants to report or block. They have to be able to see the thing
 * they come from, so nobody can go through accounts by guessing ids.
 */
export async function findTarget(
  userId: string,
  ref: TargetRef,
): Promise<Target | null> {
  const found = await look(userId, ref);
  return found && found.personId !== userId ? found : null;
}

async function look(userId: string, ref: TargetRef): Promise<Target | null> {
  if (ref.conversation) {
    const thread = await getThread(ref.conversation, userId);
    return (
      thread && {
        personId: thread.otherId,
        name: thread.otherName,
        conversationId: thread.id,
      }
    );
  }
  if (ref.booking) {
    if (!z.uuid().safeParse(ref.booking).success) return null;
    const client = alias(profile, "client");
    const provider = alias(profile, "provider");
    const [row] = await db
      .select({
        id: booking.id,
        client: { id: client.userId, name: client.displayName },
        provider: { id: provider.userId, name: provider.displayName },
      })
      .from(booking)
      // Inner joins: nobody to report once either account is gone.
      .innerJoin(client, eq(client.userId, booking.clientId))
      .innerJoin(provider, eq(provider.userId, booking.providerId))
      .where(
        and(
          eq(booking.id, ref.booking),
          or(eq(booking.clientId, userId), eq(booking.providerId, userId)),
        ),
      )
      .limit(1);
    if (!row) return null;
    const other = row.provider.id === userId ? row.client : row.provider;
    return { personId: other.id, name: other.name, bookingId: row.id };
  }
  if (ref.post) {
    const post = await getPublicPost(ref.post);
    return post && { personId: post.posterId, name: post.posterName, postId: post.id };
  }
  if (ref.provider) {
    const provider = await getProvider(ref.provider);
    return provider && { personId: provider.userId, name: provider.name };
  }
  return null;
}
