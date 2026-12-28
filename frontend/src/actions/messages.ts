"use server";

import { and, eq, exists, isNull, ne, or } from "drizzle-orm";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";

import { db } from "@/db";
import { conversation, message, user as userTable } from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import {
  alreadyKnows,
  findRecipient,
  getThread,
} from "@/features/messages/messages";
import { messageBody } from "@/features/messages/validation";
import { getT } from "@/lib/i18n/server";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { noticeEmail, sendEmail } from "@/lib/authentication/email";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

/**
 * Sends a message, in a conversation or as the first one: to a provider, or to
 * the other side of a booking.
 */
export async function sendMessageAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = Object.fromEntries(
    ["conversationId", "providerId", "bookingId", "body"].map((name) => [
      name,
      String(formData.get(name) ?? ""),
    ]),
  );
  const parsed = z.object({ body: messageBody }).safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { body } = parsed.data;
  const fail = (text: string): FormState => ({
    status: "error",
    message: text,
    fields,
  });
  let threadId: string | null = fields.conversationId || null;
  const isReply = threadId !== null;

  try {
    const limit = await rateLimit([
      {
        scope: "message:user",
        identifier: user.id,
        limit: 100,
        windowSeconds: 60 * 60,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    if (!threadId) {
      const to = await findRecipient(user.id, fields, await getT());
      if (!to) return fail("You can't write to this person.");
      threadId = to.threadId;
      if (!threadId) {
        if (to.closed) return fail(to.closed);
        const starts = await rateLimit([
          {
            scope: "message-start:user",
            identifier: user.id,
            limit: 20,
            windowSeconds: 24 * 60 * 60,
          },
        ]);
        if (!starts.success)
          return rateLimitedState(starts.retryAfterSeconds, fields);
        // The database allows one per pair, so a second tab finds the first's.
        const [added] = await db
          .insert(conversation)
          .values({ clientId: to.clientId, providerId: to.providerId })
          .onConflictDoNothing()
          .returning({ id: conversation.id });
        threadId =
          added?.id ?? (await findRecipient(user.id, fields, await getT()))?.threadId ?? null;
      }
    }

    const thread = threadId ? await getThread(threadId, user.id, await getT()) : null;
    if (!thread) return fail("This conversation isn't available anymore.");
    if (thread.closed) return fail(thread.closed);

    const [quiet, { profile }] = await Promise.all([
      alreadyKnows(thread.id, user.id),
      getAccount(user.id),
    ]);
    const now = new Date();
    await db.batch([
      db
        .insert(message)
        .values({ conversationId: thread.id, senderId: user.id, body, createdAt: now }),
      db
        .update(conversation)
        .set({ lastMessageAt: now })
        .where(eq(conversation.id, thread.id)),
    ]);
    if (!quiet) emailAboutMessage(thread, profile?.displayName ?? "Someone");
  } catch (error) {
    return authErrorState(error, fields);
  }

  if (!isReply) redirect(`${routes.messages}/${threadId}`);
  refresh();
  return { status: "success" };
}

/** Says there is a message, never what it says. */
function emailAboutMessage(
  thread: { id: string; otherId: string; post: { title: string } | null },
  senderName: string,
) {
  after(async () => {
    try {
      const [to] = await db
        .select({ email: userTable.email })
        .from(userTable)
        .where(eq(userTable.id, thread.otherId))
        .limit(1);
      if (!to) return;
      await sendEmail(
        noticeEmail({
          to: to.email,
          path: `${routes.messages}/${thread.id}`,
          write: (t) => ({
            heading: t("{name} sent you a message", { name: senderName }),
            body: [
              thread.post && t("About the post “{title}”.", { title: thread.post.title }),
              t("Open the conversation to read it and reply."),
            ]
              .filter(Boolean)
              .join(" "),
            action: t("Read the message"),
          }),
        }),
      );
    } catch (error) {
      console.error("[email] message notice failed", error);
    }
  });
}

/** Marks what the other person sent as read, once it's on the screen. */
export async function markReadAction(conversationId: string) {
  const { user } = await requireSession();
  const id = z.uuid().safeParse(conversationId);
  if (!id.success) return;

  const updated = await db
    .update(message)
    .set({ readAt: new Date() })
    .where(
      and(
        eq(message.conversationId, id.data),
        ne(message.senderId, user.id),
        isNull(message.readAt),
        exists(
          db
            .select({ id: conversation.id })
            .from(conversation)
            .where(
              and(
                eq(conversation.id, id.data),
                or(
                  eq(conversation.clientId, user.id),
                  eq(conversation.providerId, user.id),
                ),
              ),
            ),
        ),
      ),
    )
    .returning({ id: message.id });
  // The unread count is in the navigation.
  if (updated.length > 0) refresh();
}
