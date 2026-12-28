"use server";

import { and, eq, exists, inArray, notExists, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { db } from "@/db";
import {
  category,
  serviceProvider,
  serviceProviderCategory,
  organization,
  organizationMember,
  profile,
} from "@/db/schema";
import { getAccount } from "@/features/accounts/account";
import {
  accountSetupSchema,
  organizationFixSchema,
  organizationReviewSchema,
} from "@/features/accounts/validation";
import {
  authErrorState,
  rateLimitedState,
  validationErrorState,
} from "@/lib/action-error";
import { rateLimit } from "@/lib/authentication/rate-limit";
import { requirePermission, requireSession } from "@/lib/authentication/session";
import type { FormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";

const readFields = (formData: FormData, names: string[]) =>
  Object.fromEntries(
    names.map((name) => [name, String(formData.get(name) ?? "")]),
  );

const limitSetup = (userId: string) =>
  rateLimit([
    {
      scope: "account-setup:user",
      identifier: userId,
      limit: 10,
      windowSeconds: 60 * 60,
    },
  ]);

/** Membership rows linking `userId` to the organization in the outer query. */
const membership = (userId: string, role?: "owner") =>
  db
    .select({ one: sql`1` })
    .from(organizationMember)
    .where(
      and(
        eq(organizationMember.organizationId, organization.id),
        eq(organizationMember.userId, userId),
        role ? eq(organizationMember.role, role) : undefined,
      ),
    );

/**
 * Creates the signed-in person's profile, plus a service provider profile or an
 * organization if they asked for one. Works once per person.
 */
export async function setUpAccountAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = readFields(formData, [
    "type",
    "displayName",
    "barangay",
    "phone",
    "offersServices",
    "headline",
    "bio",
    "yearsExperience",
    "organizationName",
  ]);
  const availability = formData.getAll("availability").map(String);
  const categoryIds = formData.getAll("categoryIds").map(String);
  const parsed = accountSetupSchema.safeParse({
    ...fields,
    availability,
    categoryIds,
  });
  // Echoed back so the form keeps what was typed, the week included.
  const echo = {
    ...fields,
    availability: availability.join(","),
    categoryIds: categoryIds.join(","),
  };
  if (!parsed.success) return validationErrorState(parsed.error, echo);
  const { data } = parsed;

  try {
    const limit = await limitSetup(user.id);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, echo);

    const account = await getAccount(user.id);
    if (!account.profile) {
      const { displayName, phone, barangay } = data;
      // A batch is one transaction. If the form is sent twice at once, the
      // second profile insert fails and takes its organization with it.
      const addProfile = db
        .insert(profile)
        .values({ userId: user.id, displayName, phone, barangay });

      if (data.type !== "personal") {
        const id = crypto.randomUUID();
        await db.batch([
          addProfile,
          db.insert(organization).values({
            id,
            type: data.type,
            name: data.organizationName,
            phone,
            barangay,
            createdBy: user.id,
          }),
          db
            .insert(organizationMember)
            .values({ organizationId: id, userId: user.id, role: "owner" }),
        ]);
      } else if (data.offersServices) {
        const kinds = await db
          .select({ categoryId: category.id })
          .from(category)
          .where(
            and(
              inArray(category.id, data.categoryIds),
              eq(category.isActive, true),
            ),
          );
        if (kinds.length === 0)
          return {
            status: "error",
            fieldErrors: { categoryIds: ["Pick at least one kind of work."] },
            fields: echo,
          };
        await db.batch([
          addProfile,
          db.insert(serviceProvider).values({
            userId: user.id,
            headline: data.headline,
            bio: data.bio,
            yearsExperience: data.yearsExperience,
            availability: data.availability,
          }),
          db
            .insert(serviceProviderCategory)
            .values(kinds.map((kind) => ({ userId: user.id, ...kind }))),
        ]);
      } else {
        await addProfile;
      }
    }
  } catch (error) {
    return authErrorState(error, echo);
  }

  revalidatePath(routes.dashboard);
  redirect(routes.dashboard);
}

/** Sends a declined organization back for approval, by its owner only. */
export async function fixOrganizationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requireSession();

  const fields = readFields(formData, [
    "organizationId",
    "organizationName",
    "barangay",
    "phone",
  ]);
  const parsed = organizationFixSchema.safeParse(fields);
  if (!parsed.success) return validationErrorState(parsed.error, fields);
  const { data } = parsed;

  try {
    const limit = await limitSetup(user.id);
    if (!limit.success) return rateLimitedState(limit.retryAfterSeconds, fields);

    await db
      .update(organization)
      .set({
        name: data.organizationName,
        barangay: data.barangay,
        phone: data.phone,
        status: "pending",
        reviewNote: null,
        reviewedBy: null,
        reviewedAt: null,
      })
      .where(
        and(
          eq(organization.id, data.organizationId),
          eq(organization.status, "declined"),
          exists(membership(user.id, "owner")),
        ),
      );
  } catch (error) {
    return authErrorState(error, fields);
  }

  revalidatePath(routes.dashboard);
  redirect(routes.dashboard);
}

/** Approves or declines a company or LGU office that is waiting. */
export async function reviewOrganizationAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const { user } = await requirePermission({ organization: ["review"] });

  const parsed = organizationReviewSchema.safeParse(
    Object.fromEntries(formData),
  );
  if (!parsed.success) return validationErrorState(parsed.error);
  const { data } = parsed;

  try {
    // Only a waiting one, so a second admin can't undo the first one's answer,
    // and never one the reviewer belongs to.
    const updated = await db
      .update(organization)
      .set({
        status: data.decision,
        reviewNote: data.decision === "declined" ? data.reviewNote : null,
        reviewedBy: user.id,
        reviewedAt: new Date(),
      })
      .where(
        and(
          eq(organization.id, data.organizationId),
          eq(organization.status, "pending"),
          notExists(membership(user.id)),
        ),
      )
      .returning({ id: organization.id });
    if (updated.length === 0)
      return {
        status: "error",
        message:
          "This was already reviewed, or you belong to it and someone else has to review it.",
      };
  } catch (error) {
    return authErrorState(error);
  }

  revalidatePath(routes.adminAccounts);
  return { status: "success" };
}
