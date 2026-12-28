import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  isNotNull,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { cache } from "react";
import { z } from "zod";

import { db } from "@/db";
import {
  category,
  conversation,
  message,
  post,
  profile,
  servicePost,
  serviceProvider,
  user,
} from "@/db/schema";
import { notBlocked } from "@/features/safety/blocks";
import { ratingsAs } from "@/features/services/reviews";

import { manilaToday } from "./dates";

const columns = {
  id: post.id,
  status: post.status,
  title: post.title,
  summary: post.summary,
  barangay: post.barangay,
  deadline: post.deadline,
  publishedAt: post.publishedAt,
  category: category.name,
  categoryId: post.categoryId,
  categorySlug: category.slug,
  icon: category.icon,
  posterId: post.userId,
  posterName: profile.displayName,
  verifiedAt: serviceProvider.verifiedAt,
  intent: servicePost.intent,
  priceAmount: servicePost.priceAmount,
  priceUnit: servicePost.priceUnit,
  priceNote: servicePost.priceNote,
  details: servicePost.details,
  /** An offer shows the provider's own week; a need has its own. */
  availability: sql<string[]>`case when ${servicePost.intent} = 'offer' then ${serviceProvider.availability} else ${servicePost.availability} end`,
};

const allPosts = () =>
  db
    .select(columns)
    .from(post)
    .innerJoin(servicePost, eq(servicePost.postId, post.id))
    .innerJoin(category, eq(category.id, post.categoryId))
    .innerJoin(profile, eq(profile.userId, post.userId))
    .innerJoin(user, eq(user.id, post.userId))
    .leftJoin(serviceProvider, eq(serviceProvider.userId, post.userId));

/**
 * What anyone may see: open, not past its last day, and not from a suspended
 * account. Offers also disappear while their service profile is suspended.
 */
const isPublic = () =>
  and(
    eq(post.status, "open"),
    or(isNull(post.deadline), gte(post.deadline, manilaToday())),
    sql`${user.banned} is not true`,
    or(
      eq(servicePost.intent, "need"),
      and(isNotNull(serviceProvider.userId), isNull(serviceProvider.suspendedAt)),
    ),
  );

/** The job board, newest first. */
export const getOpenPosts = () =>
  allPosts().where(isPublic()).orderBy(desc(post.publishedAt)).limit(200);

export type JobPost = Awaited<ReturnType<typeof getOpenPosts>>[number];

/** One post anyone may see, or null. */
export const getPublicPost = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const [found] = await allPosts().where(and(eq(post.id, id), isPublic())).limit(1);
  return found ?? null;
});

/** One post of someone's own, whatever its status, or null. */
export async function getOwnPost(id: string, userId: string) {
  if (!z.uuid().safeParse(id).success) return null;
  const [found] = await allPosts()
    .where(and(eq(post.id, id), eq(post.userId, userId)))
    .limit(1);
  return found ?? null;
}

/** Everything someone posted, newest first, with how many offered to help. */
export function getOwnPosts(userId: string) {
  const offers = db
    .select({ postId: conversation.postId, total: count().as("total") })
    .from(conversation)
    .where(notBlocked(conversation.clientId, conversation.providerId))
    .groupBy(conversation.postId)
    .as("offers");
  return db
    .select({
      id: post.id,
      title: post.title,
      status: post.status,
      deadline: post.deadline,
      publishedAt: post.publishedAt,
      intent: servicePost.intent,
      category: category.name,
      offers: offers.total,
    })
    .from(post)
    .innerJoin(servicePost, eq(servicePost.postId, post.id))
    .innerJoin(category, eq(category.id, post.categoryId))
    .leftJoin(offers, eq(offers.postId, post.id))
    .where(eq(post.userId, userId))
    .orderBy(desc(post.createdAt))
    .limit(100);
}

/**
 * Service providers who offered to help with a need, first come first. The
 * offer is the first message; replies are read in the conversation.
 */
export function getHelpOffers(postId: string) {
  const other = alias(message, "other");
  const firstMessage = db
    .select({ id: other.id })
    .from(other)
    .where(eq(other.conversationId, conversation.id))
    .orderBy(asc(other.createdAt), asc(other.id))
    .limit(1);
  const ratings = ratingsAs("provider");
  return db
    .select({
      id: message.id,
      conversationId: conversation.id,
      providerId: conversation.providerId,
      name: profile.displayName,
      headline: serviceProvider.headline,
      verifiedAt: serviceProvider.verifiedAt,
      rating: ratings.average,
      reviewCount: ratings.total,
      body: message.body,
    })
    .from(conversation)
    .innerJoin(message, eq(message.id, firstMessage))
    .innerJoin(serviceProvider, eq(serviceProvider.userId, conversation.providerId))
    .innerJoin(profile, eq(profile.userId, conversation.providerId))
    .leftJoin(ratings, eq(ratings.personId, conversation.providerId))
    .where(
      and(
        eq(conversation.postId, postId),
        isNull(serviceProvider.suspendedAt),
        notBlocked(conversation.clientId, conversation.providerId),
      ),
    )
    .orderBy(asc(message.createdAt))
    .limit(50);
}

/** The conversation this provider's offer to help started, if they made one. */
export async function findOffer(postId: string, providerId: string) {
  const [found] = await db
    .select({ id: conversation.id })
    .from(conversation)
    .where(
      and(
        eq(conversation.postId, postId),
        eq(conversation.providerId, providerId),
      ),
    )
    .limit(1);
  return found?.id ?? null;
}
