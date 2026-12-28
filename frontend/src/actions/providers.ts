"use server";

import { and, eq, isNotNull, isNull, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { db } from "@/db";
import { serviceProvider } from "@/db/schema";
import { authErrorState } from "@/lib/action-error";
import { requirePermission } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

const reviewSchema = z.object({
  providerId: z.string().min(1).max(255),
  decision: z.enum(["verify", "unverify", "suspend", "restore"]),
});

/** An admin gives or takes the badge, or hides a provider from clients. */
export async function reviewProviderAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requirePermission({ provider: ["review"] });
  const parsed = reviewSchema.safeParse({
    providerId: formData.get("providerId"),
    decision: formData.get("decision"),
  });
  if (!parsed.success)
    return { status: "error", message: "Something went wrong. Try again." };
  const { providerId, decision } = parsed.data;
  if (providerId === user.id)
    return { status: "error", message: "Someone else has to review you." };

  const { verifiedAt, suspendedAt } = serviceProvider;
  // Each works only from the opposite state, so two admins can't undo each other.
  const [values, from] = {
    verify: [{ verifiedAt: new Date(), verifiedBy: user.id }, isNull(verifiedAt)],
    unverify: [{ verifiedAt: null, verifiedBy: null }, isNotNull(verifiedAt)],
    suspend: [{ suspendedAt: new Date() }, isNull(suspendedAt)],
    restore: [{ suspendedAt: null }, isNotNull(suspendedAt)],
  }[decision] as [Partial<typeof serviceProvider.$inferInsert>, ReturnType<typeof isNull>];

  try {
    const updated = await db
      .update(serviceProvider)
      .set(values)
      .where(
        and(
          eq(serviceProvider.userId, providerId),
          ne(serviceProvider.userId, user.id),
          from,
        ),
      )
      .returning({ userId: serviceProvider.userId });
    if (updated.length === 0)
      return {
        status: "error",
        message: "Someone already changed this. Reload the page.",
      };
  } catch (error) {
    return authErrorState(error);
  }

  revalidatePath(routes.adminProviders);
  revalidatePath(routes.providers);
  revalidatePath(routes.jobs);
  return { status: "success" };
}
