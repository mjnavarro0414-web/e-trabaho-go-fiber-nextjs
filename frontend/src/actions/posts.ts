"use server";

import { and, eq, gte, isNull, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/db";
import {
  category,
  conversation,
  message,
  post,
  servicePost,
  user as userTable,
} from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import { manilaToday } from "@/features/jobs/dates";
import { getBlock } from "@/features/safety/blocks";
import { findOffer, getPublicPost } from "@/features/jobs/posts";
import { helpOfferSchema, postSchema } from "@/features/jobs/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { noticeEmail, sendEmail } from "@/lib/authentication/email";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requirePermission, requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

const DAY = 24 * 60 * 60;

/** Every page that lists posts. */
function refreshPostPages(postId?: string) {
  revalidatePath(routes.jobs);
  revalidatePath(routes.posts);
  revalidatePath(routes.dashboard);
  if (postId) revalidatePath(`${routes.jobs}/${postId}`);
}

/** Puts a service offered or needed on the job board right away. */
export async function createPostAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = Object.fromEntries(
    [
      "intent",
      "categoryId",
      "title",
      "summary",
      "details",
      "barangay",
      "deadline",
      "priceAmount",
      "priceUnit",
      "priceNote",
    ].map((name) => [name, String(formData.get(name) ?? "")]),
  );
  const availability = formData.getAll("availability").map(String);
  const echo = { ...fields, availability: availability.join(",") };
  const parsed = postSchema(manilaToday()).safeParse({ ...fields, availability });
  if (!parsed.success) return validationErrorState(parsed.error, echo);
  const { data } = parsed;
  const fail = (text: string): FormState => ({
    status: "error",
    message: text,
    fields: echo,
  });
  const id = crypto.randomUUID();

  try {
    const limit = await rateLimit([
      {
        scope: "post-create:user",
        identifier: user.id,
        limit: 10,
        windowSeconds: DAY,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, echo);

    const [{ profile, provider }, [kind]] = await Promise.all([
      getAccount(user.id),
      db
        .select({ id: category.id })
        .from(category)
        .where(and(eq(category.id, data.categoryId), eq(category.isActive, true)))
        .limit(1),
    ]);
    if (!profile) return fail("Complete your profile before you post.");
    if (data.intent === "offer" && !provider)
      return fail("Set up your service profile before you offer services.");
    if (data.intent === "offer" && provider?.suspendedAt)
      return fail("You can't post offers while your service profile is suspended.");
    if (!kind)
      return {
        status: "error",
        fieldErrors: { categoryId: ["Choose the kind of work."] },
        fields: echo,
      };

    // A batch is one transaction, so a post never exists without its details.
    await db.batch([
      db.insert(post).values({
        id,
        type: "service",
        userId: user.id,
        categoryId: kind.id,
        title: data.title,
        summary: data.summary,
        barangay: data.barangay,
        deadline: data.deadline,
        status: "open",
        publishedAt: new Date(),
      }),
      db.insert(servicePost).values({
        postId: id,
        intent: data.intent,
        priceUnit: data.priceUnit,
        priceAmount: data.priceAmount,
        priceNote: data.priceNote,
        availability: data.availability,
        details: data.details,
      }),
    ]);
  } catch (error) {
    return authErrorState(error, echo);
  }

  refreshPostPages();
  redirect(`${routes.jobs}/${id}`);
}

/** The person who posted it takes it off the board. */
export async function closePostAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const postId = z.uuid().safeParse(formData.get("postId"));
  if (!postId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const updated = await db
      .update(post)
      .set({ status: "closed" })
      .where(
        and(
          eq(post.id, postId.data),
          eq(post.userId, user.id),
          eq(post.status, "open"),
        ),
      )
      .returning({ id: post.id });
    if (updated.length === 0)
      return { status: "error", message: "This post isn't open anymore." };
  } catch (error) {
    return authErrorState(error);
  }

  refreshPostPages(postId.data);
  return { status: "success" };
}

/** Puts a filled need back on the board, to find more people. */
export async function reopenPostAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const postId = z.uuid().safeParse(formData.get("postId"));
  if (!postId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const updated = await db
      .update(post)
      .set({ status: "open" })
      .where(
        and(
          eq(post.id, postId.data),
          eq(post.userId, user.id),
          eq(post.status, "filled"),
          or(isNull(post.deadline), gte(post.deadline, manilaToday())),
        ),
      )
      .returning({ id: post.id });
    if (updated.length === 0)
      return { status: "error", message: "This post can't be put back. Reload the page." };
  } catch (error) {
    return authErrorState(error);
  }

  refreshPostPages(postId.data);
  return { status: "success" };
}

/** An admin takes someone's post off the board. The row is kept. */
export async function removePostAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requirePermission({ post: ["remove"] });
  const postId = z.uuid().safeParse(formData.get("postId"));
  if (!postId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const updated = await db
      .update(post)
      .set({ status: "removed" })
      .where(and(eq(post.id, postId.data), eq(post.status, "open")))
      .returning({ id: post.id });
    if (updated.length === 0)
      return { status: "error", message: "This post isn't open anymore." };
  } catch (error) {
    return authErrorState(error);
  }

  refreshPostPages(postId.data);
  redirect(routes.jobs);
}

/** A service provider answers a need, once per post. */
export async function offerHelpAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = {
    postId: String(formData.get("postId") ?? ""),
    body: String(formData.get("body") ?? ""),
  };
  const parsed = helpOfferSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { postId, body } = parsed.data;
  const fail = (text: string): FormState => ({
    status: "error",
    message: text,
    fields,
  });

  try {
    const limit = await rateLimit([
      {
        scope: "post-offer:user",
        identifier: user.id,
        limit: 30,
        windowSeconds: DAY,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    const [need, { profile, provider }, already] = await Promise.all([
      getPublicPost(postId),
      getAccount(user.id),
      findOffer(postId, user.id),
    ]);
    if (!need || need.intent !== "need")
      return fail("This post isn't open anymore.");
    if (need.posterId === user.id) return fail("This is your own post.");
    if (!profile || !provider)
      return fail("Set up your service profile before you offer to help.");
    if (provider.suspendedAt)
      return fail("You can't offer to help while your service profile is suspended.");
    if (await getBlock(user.id, need.posterId))
      return fail("You can't offer to help with this post.");
    if (already) return fail("You already offered to help with this.");

    const now = new Date();
    const conversationId = crypto.randomUUID();
    // The database allows one per pair and post, so sending twice at once fails.
    await db.batch([
      db.insert(conversation).values({
        id: conversationId,
        clientId: need.posterId,
        providerId: user.id,
        postId,
        lastMessageAt: now,
      }),
      db.insert(message).values({ conversationId, senderId: user.id, body }),
    ]);

    after(async () => {
      try {
        const [poster] = await db
          .select({ email: userTable.email })
          .from(userTable)
          .where(eq(userTable.id, need.posterId))
          .limit(1);
        if (!poster) return;
        await sendEmail(
          noticeEmail({
            to: poster.email,
            path: `${routes.jobs}/${postId}`,
            write: (t) => ({
              heading: t("{name} offered to help", { name: profile.displayName }),
              body: t(
                "About your post “{title}”. Read their message, then reply or book them.",
                { title: need.title },
              ),
              action: t("See who offered"),
            }),
          }),
        );
      } catch (error) {
        console.error("[email] help offer notice failed", error);
      }
    });
  } catch (error) {
    return authErrorState(error, fields);
  }

  refreshPostPages(postId);
  return { status: "success" };
}
