import { english, type T } from "@/lib/i18n/translate";
import "server-only";

import {
  and,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
  ne,
  or,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { z } from "zod";

import { db } from "@/db";
import {
  booking,
  conversation,
  message,
  post,
  profile,
  serviceProvider,
  user,
} from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import { getBlock, type Block } from "@/features/safety/blocks";
import { getProvider } from "@/features/services/providers";

const client = alias(profile, "client");
const provider = alias(profile, "provider");
const clientUser = alias(user, "client_user");
const providerUser = alias(user, "provider_user");

/** Only the two people in a conversation may see it. */
const isIn = (userId: string) =>
  or(eq(conversation.clientId, userId), eq(conversation.providerId, userId));

/** Messages someone else sent this person that they haven't opened. */
const isUnreadBy = (userId: string) =>
  and(isNull(message.readAt), ne(message.senderId, userId));

export async function countUnread(userId: string) {
  const [row] = await db
    .select({ total: count() })
    .from(message)
    .innerJoin(conversation, eq(conversation.id, message.conversationId))
    .where(and(isIn(userId), isUnreadBy(userId)));
  return row?.total ?? 0;
}

/** Someone's conversations, the latest message first. */
export async function getThreads(userId: string) {
  const threads = await db
    .select({
      id: conversation.id,
      providerId: conversation.providerId,
      clientName: client.displayName,
      providerName: provider.displayName,
      postTitle: post.title,
      lastMessageAt: conversation.lastMessageAt,
    })
    .from(conversation)
    .innerJoin(client, eq(client.userId, conversation.clientId))
    .innerJoin(provider, eq(provider.userId, conversation.providerId))
    .leftJoin(post, eq(post.id, conversation.postId))
    .where(and(isIn(userId), isNotNull(conversation.lastMessageAt)))
    .orderBy(desc(conversation.lastMessageAt))
    .limit(100);
  if (threads.length === 0) return [];

  const ids = threads.map(({ id }) => id);
  const [latest, unread] = await Promise.all([
    db
      .selectDistinctOn([message.conversationId], {
        conversationId: message.conversationId,
        senderId: message.senderId,
        body: message.body,
      })
      .from(message)
      .where(inArray(message.conversationId, ids))
      .orderBy(message.conversationId, desc(message.createdAt), desc(message.id)),
    db
      .select({ conversationId: message.conversationId, total: count() })
      .from(message)
      .where(and(inArray(message.conversationId, ids), isUnreadBy(userId)))
      .groupBy(message.conversationId),
  ]);
  return threads.map(({ clientName, providerName, providerId, ...thread }) => {
    const last = latest.find((item) => item.conversationId === thread.id);
    const asProvider = providerId === userId;
    return {
      ...thread,
      asProvider,
      otherName: asProvider ? clientName : providerName,
      lastBody: last?.body ?? "",
      lastIsMine: last?.senderId === userId,
      unread: unread.find((item) => item.conversationId === thread.id)?.total ?? 0,
    };
  });
}

type Standing = {
  asProvider: boolean;
  otherName: string;
  suspendedAt: Date | null;
  otherBanned: boolean | null;
};

/** The blocked person is only told what anyone else would be. */
const whyBlocked = (block: Block | null, otherName: string, t: T) =>
  !block
    ? null
    : block.byMe
      ? t("You blocked {name}. You can unblock them in Settings.", { name: otherName })
      : t("{name} can't get messages right now.", { name: otherName });

/** Why nobody can write here right now, or null when they can. */
function whyClosed({ asProvider, otherName, suspendedAt, otherBanned }: Standing, t: T) {
  if (asProvider && suspendedAt)
    return t("You can't send messages while your service profile is suspended.");
  if (suspendedAt || otherBanned)
    return t("{name} can't get messages right now.", { name: otherName });
  return null;
}

/** One conversation this person is in, or null. */
export async function getThread(id: string, userId: string, t: T = english) {
  if (!z.uuid().safeParse(id).success) return null;
  const [row] = await db
    .select({
      id: conversation.id,
      clientId: conversation.clientId,
      providerId: conversation.providerId,
      clientName: client.displayName,
      providerName: provider.displayName,
      clientBanned: clientUser.banned,
      providerBanned: providerUser.banned,
      suspendedAt: serviceProvider.suspendedAt,
      post: {
        id: post.id,
        title: post.title,
        status: post.status,
        deadline: post.deadline,
        ownerId: post.userId,
      },
    })
    .from(conversation)
    .innerJoin(client, eq(client.userId, conversation.clientId))
    .innerJoin(provider, eq(provider.userId, conversation.providerId))
    .innerJoin(clientUser, eq(clientUser.id, conversation.clientId))
    .innerJoin(providerUser, eq(providerUser.id, conversation.providerId))
    .innerJoin(
      serviceProvider,
      eq(serviceProvider.userId, conversation.providerId),
    )
    .leftJoin(post, eq(post.id, conversation.postId))
    .where(and(eq(conversation.id, id), isIn(userId)))
    .limit(1);
  if (!row) return null;

  const asProvider = row.providerId === userId;
  const otherName = asProvider ? row.clientName : row.providerName;
  const otherId = asProvider ? row.clientId : row.providerId;
  const block = await getBlock(userId, otherId);
  return {
    id: row.id,
    providerId: row.providerId,
    otherId,
    otherName,
    asProvider,
    post: row.post,
    closed:
      whyBlocked(block, otherName, t) ??
      whyClosed({
        asProvider,
        otherName,
        suspendedAt: row.suspendedAt,
        otherBanned: asProvider ? row.clientBanned : row.providerBanned,
      }, t),
  };
}

export const MESSAGES_SHOWN = 200;

/** The latest messages, oldest first. Check getThread() before calling this. */
export async function getMessages(conversationId: string) {
  const rows = await db
    .select({
      id: message.id,
      senderId: message.senderId,
      body: message.body,
      readAt: message.readAt,
      createdAt: message.createdAt,
    })
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(desc(message.createdAt), desc(message.id))
    .limit(MESSAGES_SHOWN);
  return rows.reverse();
}

/** The pair's conversation about this post, or else their general one. */
async function findThread(
  clientId: string,
  providerId: string,
  postId: string | null,
) {
  const rows = await db
    .select({ id: conversation.id, postId: conversation.postId })
    .from(conversation)
    .where(
      and(
        eq(conversation.clientId, clientId),
        eq(conversation.providerId, providerId),
        postId
          ? or(eq(conversation.postId, postId), isNull(conversation.postId))
          : isNull(conversation.postId),
      ),
    );
  return (rows.find((row) => row.postId !== null) ?? rows[0])?.id ?? null;
}

export type Recipient = { providerId?: string; bookingId?: string };

/**
 * Who a first message would go to. A client can write to any provider taking
 * work; a provider can only write to a client who asked to book them. Null
 * when there is no such person.
 */
export async function findRecipient(
  userId: string,
  { providerId, bookingId }: Recipient,
  t: T = english,
) {
  if (bookingId) {
    if (!z.uuid().safeParse(bookingId).success) return null;
    const [row] = await db
      .select({
        clientId: client.userId,
        providerId: provider.userId,
        postId: booking.postId,
        clientName: client.displayName,
        providerName: provider.displayName,
        clientBanned: clientUser.banned,
        providerBanned: providerUser.banned,
        suspendedAt: serviceProvider.suspendedAt,
      })
      .from(booking)
      // Inner joins: nobody to write to once either account is gone.
      .innerJoin(client, eq(client.userId, booking.clientId))
      .innerJoin(clientUser, eq(clientUser.id, booking.clientId))
      .innerJoin(provider, eq(provider.userId, booking.providerId))
      .innerJoin(providerUser, eq(providerUser.id, booking.providerId))
      .innerJoin(serviceProvider, eq(serviceProvider.userId, booking.providerId))
      .where(
        and(
          eq(booking.id, bookingId),
          inArray(booking.status, ["requested", "accepted"]),
          or(eq(booking.clientId, userId), eq(booking.providerId, userId)),
        ),
      )
      .limit(1);
    if (!row) return null;
    const asProvider = row.providerId === userId;
    const otherName = asProvider ? row.clientName : row.providerName;
    const block = await getBlock(
      userId,
      asProvider ? row.clientId : row.providerId,
    );
    return {
      clientId: row.clientId,
      providerId: row.providerId,
      otherName,
      threadId: await findThread(row.clientId, row.providerId, row.postId),
      closed:
        whyBlocked(block, otherName, t) ??
        whyClosed({
          asProvider,
          otherName,
          suspendedAt: row.suspendedAt,
          otherBanned: asProvider ? row.clientBanned : row.providerBanned,
      }, t),
    };
  }

  if (!providerId || providerId === userId) return null;
  const [found, { profile: own }, threadId, block] = await Promise.all([
    getProvider(providerId),
    getAccount(userId),
    findThread(userId, providerId, null),
    getBlock(userId, providerId),
  ]);
  if (!found) return null;
  return {
    clientId: userId,
    providerId,
    otherName: found.name,
    threadId,
    closed: !own
      ? t("Complete your profile before you write to someone.")
      : (whyBlocked(block, found.name, t) ??
        (found.isAvailable
          ? null
          : t("{name} isn't taking work right now.", { name: found.name }))),
  };
}

const minutesAgo = (minutes: number) => new Date(Date.now() - minutes * 60_000);

/**
 * Whether an email about a new message would only be noise: the other person
 * is reading along, or was emailed about one they still haven't opened.
 */
export async function alreadyKnows(conversationId: string, senderId: string) {
  const isMine = eq(message.senderId, senderId);
  const [found] = await db
    .select({ id: message.id })
    .from(message)
    .where(
      and(
        eq(message.conversationId, conversationId),
        or(
          and(
            isMine,
            isNull(message.readAt),
            gt(message.createdAt, minutesAgo(60)),
          ),
          and(isMine, gt(message.readAt, minutesAgo(5))),
          and(
            ne(message.senderId, senderId),
            gt(message.createdAt, minutesAgo(5)),
          ),
        ),
      ),
    )
    .limit(1);
  return found !== undefined;
}
