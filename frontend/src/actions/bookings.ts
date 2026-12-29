"use server";

import { and, eq, gt, gte, inArray, isNotNull, lt, lte, or } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { db } from "@/db";
import { isUniqueViolation } from "@/db/errors";
import { booking, category, post, review, servicePost } from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import { manilaToday } from "@/features/jobs/dates";
import { emailAboutBooking } from "@/features/services/booking-emails";
import { getProvider } from "@/features/services/providers";
import { getBlock } from "@/features/safety/blocks";
import { fillPost, unfillPost } from "@/features/services/filled-posts";
import { addDays } from "@/features/services/format";
import { isOpenNoShow } from "@/features/services/provider-dashboard";
import {
  bookingRequestSchema,
  CLIENT_DAYS_TO_FINISH,
  reviewSchema,
} from "@/features/services/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

const answerSchema = z.object({
  bookingId: z.uuid(),
  answer: z.enum(["accepted", "declined"]),
});

/** The service provider's answer to a client's request. It can't be changed. */
export async function answerRequestAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const parsed = answerSchema.safeParse({
    bookingId: formData.get("bookingId"),
    answer: formData.get("answer"),
  });
  if (!parsed.success)
    return { status: "error", message: "Something went wrong. Try again." };
  const { bookingId, answer } = parsed.data;
  const accepting = answer === "accepted";

  try {
    const limit = await rateLimit([
      {
        scope: "booking-answer:user",
        identifier: user.id,
        limit: 60,
        windowSeconds: 60 * 60,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

    const { provider } = await getAccount(user.id);
    if (accepting && provider?.suspendedAt)
      return {
        status: "error",
        message: "You can't accept work while your service profile is suspended.",
      };

    if (accepting) {
      const [asked] = await db
        .select({ clientId: booking.clientId })
        .from(booking)
        .where(and(eq(booking.id, bookingId), eq(booking.providerId, user.id)))
        .limit(1);
      const block =
        asked?.clientId && (await getBlock(user.id, asked.clientId));
      if (block)
        return {
          status: "error",
          message: block.byMe
            ? "You blocked this client. Decline the request, or unblock them in Settings."
            : "This request can't be accepted anymore. You can decline it.",
        };
    }

    // One guarded update, so two answers, or an answer and a cancellation,
    // can't both go through.
    const acceptedAt = new Date();
    const answering = db
      .update(booking)
      .set({ status: answer, ...(accepting ? { acceptedAt } : {}) })
      .where(
        and(
          eq(booking.id, bookingId),
          eq(booking.providerId, user.id),
          eq(booking.status, "requested"),
          // Past its day, a request has expired.
          gte(booking.scheduledOn, manilaToday()),
          accepting ? isNotNull(booking.clientId) : undefined,
        ),
      )
      .returning({ id: booking.id });
    const [updated] = accepting
      ? await db.batch([answering, fillPost(bookingId, acceptedAt)])
      : [await answering];
    if (updated.length === 0)
      return {
        status: "error",
        message: accepting
          ? "This request can't be accepted anymore. Reload the page to see what changed."
          : "This request was already answered, cancelled or has expired. Reload the page.",
      };
    emailAboutBooking(bookingId, answer);
  } catch (error) {
    return authErrorState(error);
  }

  refreshBookingPages();
  return { status: "success" };
}

/** Every page that lists bookings, for either side. */
function refreshBookingPages() {
  revalidatePath(routes.bookings);
  revalidatePath(routes.dashboard);
  revalidatePath(routes.pastJobs);
  // Accepting or cancelling can also move a post off or onto the board.
  revalidatePath(routes.posts);
  revalidatePath(routes.jobs);
  revalidatePath(routes.client);
}

/** A client asks a service provider to do some work. */
export async function requestBookingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = Object.fromEntries(
    [
      "providerId",
      "categoryId",
      "description",
      "scheduledOn",
      "timeSlot",
      "barangay",
      "address",
      "priceAmount",
      "priceUnit",
      "postId",
    ].map((name) => [name, String(formData.get(name) ?? "")]),
  );
  const fail = (message: string): FormState => ({
    status: "error",
    message,
    fields,
  });
  const parsed = bookingRequestSchema(manilaToday()).safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { data } = parsed;

  try {
    const limit = await rateLimit([
      {
        scope: "booking-request:user",
        identifier: user.id,
        limit: 20,
        windowSeconds: 24 * 60 * 60,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    const postId = z.uuid().safeParse(fields.postId);
    const [{ profile }, provider, [kind], [same], [from]] = await Promise.all([
      getAccount(user.id),
      getProvider(fields.providerId),
      db
        .select({ id: category.id })
        .from(category)
        .where(and(eq(category.id, data.categoryId), eq(category.isActive, true)))
        .limit(1),
      db
        .select({ id: booking.id })
        .from(booking)
        .where(
          and(
            eq(booking.clientId, user.id),
            eq(booking.providerId, fields.providerId),
            eq(booking.scheduledOn, data.scheduledOn),
            eq(booking.timeSlot, data.timeSlot),
            inArray(booking.status, ["requested", "accepted"]),
          ),
        )
        .limit(1),
      // Only linked when it's the provider's offer or this client's need.
      postId.success
        ? db
            .select({ id: post.id })
            .from(post)
            .innerJoin(servicePost, eq(servicePost.postId, post.id))
            .where(
              and(
                eq(post.id, postId.data),
                or(
                  and(
                    eq(servicePost.intent, "offer"),
                    eq(post.userId, fields.providerId),
                  ),
                  and(
                    eq(servicePost.intent, "need"),
                    eq(post.userId, user.id),
                  ),
                ),
              ),
            )
            .limit(1)
        : [],
    ]);
    if (!profile) return fail("Complete your profile before you book someone.");
    if (fields.providerId === user.id) return fail("You can't book yourself.");
    // Said the same way as below, so nobody learns they were blocked.
    const block = await getBlock(user.id, fields.providerId);
    if (block?.byMe)
      return fail("You blocked this service provider. You can unblock them in Settings.");
    if (block || !provider?.isAvailable)
      return fail("This service provider isn't taking work right now.");
    if (!kind)
      return {
        status: "error",
        fieldErrors: { categoryId: ["Choose the kind of work."] },
        fields,
      };
    if (same)
      return fail("You already asked this service provider for that day and time.");

    const [added] = await db
      .insert(booking)
      .values({
        clientId: user.id,
        providerId: provider.userId,
        postId: from?.id,
        ...data,
      })
      .returning({ id: booking.id });
    if (added) emailAboutBooking(added.id, "requested");
  } catch (error) {
    // The same request sent twice at once: the check above missed it.
    if (isUniqueViolation(error, "booking_open_slot_key"))
      return fail("You already asked this service provider for that day and time.");
    return authErrorState(error, fields);
  }

  refreshBookingPages();
  redirect(`${routes.bookings}?sent=1`);
}

/**
 * Calls off a booking. The client can until the day of an accepted job; from
 * then on only the provider can, so finished work can't be cancelled to avoid
 * a review.
 */
export async function cancelBookingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const bookingId = z.uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const cancelling = db
      .update(booking)
      .set({ status: "cancelled", cancelledBy: user.id })
      .where(
        and(
          eq(booking.id, bookingId.data),
          or(
            and(
              eq(booking.clientId, user.id),
              or(
                and(
                  eq(booking.status, "requested"),
                  gte(booking.scheduledOn, manilaToday()),
                ),
                and(
                  eq(booking.status, "accepted"),
                  gt(booking.scheduledOn, manilaToday()),
                ),
              ),
            ),
            // A request is declined instead.
            and(
              eq(booking.providerId, user.id),
              eq(booking.status, "accepted"),
            ),
          ),
        ),
      )
      .returning({ id: booking.id, clientId: booking.clientId });
    // A client who cancels may not need it anymore, so only a provider's
    // cancellation puts the post back.
    const [updated] = await db.batch([
      cancelling,
      unfillPost(bookingId.data, user.id),
    ]);
    if (updated.length === 0)
      return {
        status: "error",
        message: "This booking can't be cancelled anymore. Reload the page.",
      };
    emailAboutBooking(
      bookingId.data,
      updated[0]?.clientId === user.id
        ? "cancelledByClient"
        : "cancelledByProvider",
    );
  } catch (error) {
    return authErrorState(error);
  }

  refreshBookingPages();
  return { status: "success" };
}

/**
 * Marks accepted work as done: the client from the day of the job, or the
 * provider once the client has had a week to do it.
 */
export async function finishBookingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const bookingId = z.uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success)
    return { status: "error", message: "Something went wrong. Try again." };
  const today = manilaToday();

  try {
    const updated = await db
      .update(booking)
      .set({ status: "completed", completedAt: new Date() })
      .where(
        and(
          eq(booking.id, bookingId.data),
          eq(booking.status, "accepted"),
          or(
            and(
              eq(booking.clientId, user.id),
              lte(booking.scheduledOn, today),
            ),
            and(
              eq(booking.providerId, user.id),
              lt(booking.scheduledOn, addDays(today, -CLIENT_DAYS_TO_FINISH)),
            ),
          ),
        ),
      )
      .returning({ id: booking.id, clientId: booking.clientId });
    if (updated.length === 0)
      return {
        status: "error",
        message: "This job can't be marked as done. Reload the page to see what changed.",
      };
    emailAboutBooking(
      bookingId.data,
      updated[0]?.clientId === user.id
        ? "finishedByClient"
        : "finishedByProvider",
    );
  } catch (error) {
    return authErrorState(error);
  }

  refreshBookingPages();
  return { status: "success" };
}

/** The client says the provider never came, from the day after the job. */
export async function reportNoShowAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const bookingId = z.uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const updated = await db
      .update(booking)
      .set({ status: "no_show" })
      .where(
        and(
          eq(booking.id, bookingId.data),
          eq(booking.clientId, user.id),
          eq(booking.status, "accepted"),
          lt(booking.scheduledOn, manilaToday()),
        ),
      )
      .returning({ id: booking.id });
    if (updated.length === 0)
      return {
        status: "error",
        message: "This can't be reported. Reload the page to see what changed.",
      };
    emailAboutBooking(bookingId.data, "noShowReported");
  } catch (error) {
    return authErrorState(error);
  }

  refreshBookingPages();
  return { status: "success" };
}

/**
 * The provider says they did come. The job then counts as done, so each side
 * can tell its story in a review.
 */
export async function denyNoShowAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const bookingId = z.uuid().safeParse(formData.get("bookingId"));
  if (!bookingId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    const updated = await db
      .update(booking)
      .set({ status: "completed", completedAt: new Date() })
      .where(
        and(
          eq(booking.id, bookingId.data),
          eq(booking.providerId, user.id),
          isOpenNoShow(manilaToday()),
        ),
      )
      .returning({ id: booking.id });
    if (updated.length === 0)
      return {
        status: "error",
        message: "This report can't be answered anymore. Reload the page.",
      };
    emailAboutBooking(bookingId.data, "noShowDenied");
  } catch (error) {
    return authErrorState(error);
  }

  refreshBookingPages();
  return { status: "success" };
}

/** Either side reviews the other, once, after the work is done. */
export async function reviewBookingAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = Object.fromEntries(
    ["bookingId", "rating", "comment"].map((name) => [
      name,
      String(formData.get(name) ?? ""),
    ]),
  );
  const parsed = reviewSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { bookingId, rating, comment } = parsed.data;
  const fail = (message: string): FormState => ({
    status: "error",
    message,
    fields,
  });

  try {
    const [done] = await db
      .select({ clientId: booking.clientId, providerId: booking.providerId })
      .from(booking)
      .where(and(eq(booking.id, bookingId), eq(booking.status, "completed")))
      .limit(1);
    // Which side they are comes from the booking, never from the form.
    const author =
      done?.clientId === user.id
        ? "client"
        : done?.providerId === user.id
          ? "provider"
          : null;
    if (!done || !author) return fail("You can't review this booking.");
    if (!done.clientId || !done.providerId)
      return fail("This person's account is gone, so you can't review them.");

    const added = await db
      .insert(review)
      .values({ bookingId, author, rating, comment })
      .onConflictDoNothing()
      .returning({ bookingId: review.bookingId });
    if (added.length === 0) return fail("You already reviewed this booking.");
  } catch (error) {
    return authErrorState(error, fields);
  }

  refreshBookingPages();
  return { status: "success" };
}
