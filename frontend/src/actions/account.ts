"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

import { deleteAccount, whyNotDelete } from "@/features/accounts/delete-account";
import { getT } from "@/lib/i18n/server";
import {
  accountDeletedEmail,
  passwordChangedEmail,
  sendEmailInBackground,
} from "@/lib/authentication/email";
import type { FormState } from "@/lib/form-state";
import { findOwnSessionToken } from "@/lib/authentication/own-sessions";
import { getFreshSession, requireSession } from "@/lib/authentication/session";
import { changePasswordSchema, deleteAccountSchema } from "@/lib/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { auth } from "@/lib/authentication/auth";
import { routes } from "@/lib/routes";

export async function changePasswordAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const parsed = changePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return validationErrorState(parsed.error);

  const limit = await rateLimit([
    {
      scope: "change-password:user",
      identifier: user.id,
      limit: 5,
      windowSeconds: 15 * 60,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

  try {
    // Signs out every other device and issues a new session for this one.
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: true,
      },
      headers: await headers(),
    });
  } catch (error) {
    return authErrorState(error);
  }

  sendEmailInBackground(
    passwordChangedEmail({ to: user.email, name: user.name, t: await getT() }),
  );
  revalidatePath(routes.settings);

  return {
    status: "success",
    message: "Password changed. Your other devices have been signed out.",
  };
}

const sessionIdSchema = z.string().min(1).max(255);

export async function revokeSessionAction(formData: FormData): Promise<void> {
  const { session: current, user } = await requireSession();

  const sessionId = sessionIdSchema.safeParse(formData.get("sessionId"));
  if (!sessionId.success || sessionId.data === current.id) return;

  // Session tokens never leave the server: the form only carries the session ID,
  // which is resolved to a token from this user's own sessions.
  const token = await findOwnSessionToken(user.id, sessionId.data);
  if (!token) return;

  await auth.api.revokeSession({
    body: { token },
    headers: await headers(),
  });
  revalidatePath(routes.settings);
}

export async function revokeOtherSessionsAction(): Promise<void> {
  await requireSession();
  await auth.api.revokeOtherSessions({ headers: await headers() });
  revalidatePath(routes.settings);
}

/** How recently someone without a password must have signed in to delete their account. */
const RECENT_SIGN_IN_MINUTES = 15;

/** Deletes the signed-in person's own account, for good. */
export async function deleteAccountAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const current = await getFreshSession();
  if (!current) redirect(routes.signIn);
  const { session, user } = current;

  const parsed = deleteAccountSchema.safeParse({
    understood: formData.get("understood") ?? "",
    password: formData.get("password") ?? undefined,
  });
  if (!parsed.success) return validationErrorState(parsed.error);
  const { password } = parsed.data;

  const limit = await rateLimit([
    {
      scope: "delete-account:user",
      identifier: user.id,
      limit: 5,
      windowSeconds: 15 * 60,
    },
  ]);
  if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

  const requestHeaders = await headers();
  try {
    // An owner looking at the site as someone else can't delete them.
    if (session.impersonatedBy || (await whyNotDelete(user)))
      return {
        status: "error",
        message: "This account can't be deleted from here. Reload the page.",
      };

    const accounts = await auth.api.listUserAccounts({ headers: requestHeaders });
    if (accounts.some(({ providerId }) => providerId === "credential")) {
      if (!password)
        return {
          status: "error",
          fieldErrors: { password: ["Enter your password."] },
        };
      await auth.api.verifyPassword({ body: { password }, headers: requestHeaders });
    } else if (
      Date.now() - new Date(session.createdAt).getTime() >
      RECENT_SIGN_IN_MINUTES * 60 * 1000
    )
      return {
        status: "error",
        message: (await getT())(
          "To confirm it's you, sign out, sign in again, and come back here within {n} minutes.",
          { n: RECENT_SIGN_IN_MINUTES },
        ),
      };

    const notices = await deleteAccount(user.id);
    for (const notice of notices) sendEmailInBackground(notice);
    sendEmailInBackground(accountDeletedEmail({ to: user.email, t: await getT() }));
  } catch (error) {
    return authErrorState(error);
  }

  try {
    // The session went with the account; this clears its cookies.
    await auth.api.signOut({ headers: requestHeaders });
  } catch (error) {
    console.warn("[auth] sign-out after deletion failed", error);
  }
  redirect(`${routes.signIn}?deleted=success`);
}
