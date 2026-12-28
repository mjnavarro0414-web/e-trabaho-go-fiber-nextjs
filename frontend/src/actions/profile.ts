"use server";

import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import {
  category,
  profile,
  serviceProvider,
  serviceProviderCategory,
} from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import {
  profileSchema,
  providerSchema,
} from "@/features/accounts/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

const readFields = (formData: FormData, names: string[]) =>
  Object.fromEntries(
    names.map((name) => [name, String(formData.get(name) ?? "")]),
  );

const limitEdits = (userId: string) =>
  rateLimit([
    {
      scope: "profile-edit:user",
      identifier: userId,
      limit: 30,
      windowSeconds: 60 * 60,
    },
  ]);

/** Every page that shows profile details. */
function refreshProfilePages() {
  revalidatePath(routes.dashboard);
  revalidatePath(routes.client);
  revalidatePath(routes.profile);
  revalidatePath(routes.profileProvider);
}

const noProfile: FormState = {
  status: "error",
  message: "Set up your account first.",
};

/** Saves the personal details every account has. */
export async function updateProfileAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = readFields(formData, ["displayName", "barangay", "phone"]);
  const parsed = profileSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);

  try {
    const limit = await limitEdits(user.id);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    const updated = await db
      .update(profile)
      .set(parsed.data)
      .where(eq(profile.userId, user.id))
      .returning({ userId: profile.userId });
    if (updated.length === 0) return { ...noProfile, fields };
  } catch (error) {
    return authErrorState(error, fields);
  }

  refreshProfilePages();
  return { status: "success", message: "Your details are saved." };
}

/**
 * Creates the signed-in person's service provider profile, or updates it.
 * Admin-only fields (verified, suspended) are never touched here.
 */
export async function saveProviderAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = readFields(formData, [
    "headline",
    "bio",
    "yearsExperience",
    "isAvailable",
  ]);
  const availability = formData.getAll("availability").map(String);
  const categoryIds = formData.getAll("categoryIds").map(String);
  const parsed = providerSchema.safeParse({
    ...fields,
    availability,
    categoryIds,
  });
  const echo = {
    ...fields,
    availability: availability.join(","),
    categoryIds: categoryIds.join(","),
  };
  if (!parsed.success) return validationErrorState(parsed.error, echo);
  const { data } = parsed;

  try {
    const limit = await limitEdits(user.id);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, echo);

    const [account, kinds] = await Promise.all([
      getAccount(user.id),
      db
        .select({ categoryId: category.id })
        .from(category)
        .where(
          and(inArray(category.id, data.categoryIds), eq(category.isActive, true)),
        ),
    ]);
    if (!account.profile) return { ...noProfile, fields: echo };
    if (kinds.length === 0)
      return {
        status: "error",
        fieldErrors: { categoryIds: ["Pick at least one kind of work."] },
        fields: echo,
      };

    const values = {
      headline: data.headline,
      bio: data.bio,
      yearsExperience: data.yearsExperience,
      isAvailable: data.isAvailable,
      availability: data.availability,
    };
    // One transaction, so the kinds of work are never left half saved.
    await db.batch([
      db
        .insert(serviceProvider)
        .values({ userId: user.id, ...values })
        .onConflictDoUpdate({ target: serviceProvider.userId, set: values }),
      db
        .delete(serviceProviderCategory)
        .where(eq(serviceProviderCategory.userId, user.id)),
      db
        .insert(serviceProviderCategory)
        .values(kinds.map((kind) => ({ userId: user.id, ...kind }))),
    ]);
  } catch (error) {
    return authErrorState(error, echo);
  }

  refreshProfilePages();
  return { status: "success", message: "Your service profile is saved." };
}

/** Opens or closes the signed-in service provider for new work. */
export async function setTakingWorkAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();
  const isAvailable = formData.get("isAvailable") === "on";

  try {
    const limit = await limitEdits(user.id);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds);

    const updated = await db
      .update(serviceProvider)
      .set({ isAvailable })
      .where(eq(serviceProvider.userId, user.id))
      .returning({ userId: serviceProvider.userId });
    if (updated.length === 0)
      return { status: "error", message: "Set up your service profile first." };
  } catch (error) {
    return authErrorState(error);
  }

  refreshProfilePages();
  return { status: "success" };
}
