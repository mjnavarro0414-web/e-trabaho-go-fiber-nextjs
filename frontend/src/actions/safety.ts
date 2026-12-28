"use server";

import { and, eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { report, userBlock } from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import { notAbout } from "@/features/safety/reports";
import { findTarget, TARGET_KEYS } from "@/features/safety/target";
import { handleReportSchema, reportSchema } from "@/features/safety/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requirePermission, requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";

const read = (formData: FormData, names: readonly string[]) =>
  Object.fromEntries(
    names.map((name) => [name, String(formData.get(name) ?? "")]),
  );

const nobody = "You can't report or block this person. Reload the page.";

/** Tells the admins about someone, and blocks them too if asked. */
export async function reportAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const ref = read(formData, TARGET_KEYS);
  const fields = read(formData, ["reason", "details", "block"]);
  const parsed = reportSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { reason, details, block } = parsed.data;

  try {
    const limit = await rateLimit([
      {
        scope: "report:user",
        identifier: user.id,
        limit: 10,
        windowSeconds: 24 * 60 * 60,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    const [target, { profile }] = await Promise.all([
      findTarget(user.id, ref),
      getAccount(user.id),
    ]);
    if (!target) return { status: "error", message: nobody, fields };
    const { personId, conversationId, postId, bookingId } = target;

    const sending = db.insert(report).values({
      reporterId: user.id,
      reportedId: personId,
      reason,
      details,
      conversationId,
      postId,
      bookingId,
    });
    if (block && profile)
      await db.batch([sending, blocking(user.id, personId)]);
    else await sending;
  } catch (error) {
    return authErrorState(error, fields);
  }

  return { status: "success" };
}

const blocking = (blockerId: string, blockedId: string) =>
  db.insert(userBlock).values({ blockerId, blockedId }).onConflictDoNothing();

/** Stops two people from booking, messaging or finding each other. */
export async function blockAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  try {
    const limit = await rateLimit([
      {
        scope: "block:user",
        identifier: user.id,
        limit: 60,
        windowSeconds: 24 * 60 * 60,
      },
    ]);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

    const [target, { profile }] = await Promise.all([
      findTarget(user.id, read(formData, TARGET_KEYS)),
      getAccount(user.id),
    ]);
    if (!target || !profile) return { status: "error", message: nobody };
    await blocking(user.id, target.personId);
  } catch (error) {
    return authErrorState(error);
  }

  refresh();
  return { status: "success" };
}

/** Undoes someone's own block. */
export async function unblockAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const personId = z.string().min(1).max(255).safeParse(formData.get("personId"));
  if (!personId.success)
    return { status: "error", message: "Something went wrong. Try again." };

  try {
    await db
      .delete(userBlock)
      .where(
        and(
          eq(userBlock.blockerId, user.id),
          eq(userBlock.blockedId, personId.data),
        ),
      );
  } catch (error) {
    return authErrorState(error);
  }

  refresh();
  return { status: "success" };
}

/** An admin closes a report, saying whether anything was done. */
export async function handleReportAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requirePermission({ report: ["review"] });
  const fields = read(formData, ["reportId", "outcome", "adminNote"]);
  const parsed = handleReportSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { reportId, outcome, adminNote } = parsed.data;

  try {
    const updated = await db
      .update(report)
      .set({ status: outcome, adminNote, handledBy: user.id, handledAt: new Date() })
      .where(
        and(eq(report.id, reportId), eq(report.status, "open"), notAbout(user.id)),
      )
      .returning({ id: report.id });
    if (updated.length === 0)
      return {
        status: "error",
        message: "Someone already handled this. Reload the page.",
        fields,
      };
  } catch (error) {
    return authErrorState(error, fields);
  }

  refresh();
  return { status: "success" };
}
