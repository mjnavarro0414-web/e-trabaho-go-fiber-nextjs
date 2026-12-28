import "server-only";

import { asc, eq } from "drizzle-orm";
import { cache } from "react";

import { db } from "@/db";
import {
  serviceProvider,
  organization,
  organizationMember,
  profile,
} from "@/db/schema";

/** Someone's profiles and organizations. `profile` is null until setup. */
export const getAccount = cache(async (userId: string) => {
  const [people, organizations] = await Promise.all([
    db
      .select({ profile, provider: serviceProvider })
      .from(profile)
      .leftJoin(serviceProvider, eq(serviceProvider.userId, profile.userId))
      .where(eq(profile.userId, userId))
      .limit(1),
    db
      .select({
        id: organization.id,
        type: organization.type,
        name: organization.name,
        phone: organization.phone,
        barangay: organization.barangay,
        status: organization.status,
        reviewNote: organization.reviewNote,
        role: organizationMember.role,
      })
      .from(organizationMember)
      .innerJoin(
        organization,
        eq(organization.id, organizationMember.organizationId),
      )
      .where(eq(organizationMember.userId, userId))
      .orderBy(asc(organization.createdAt)),
  ]);
  return {
    profile: people[0]?.profile ?? null,
    provider: people[0]?.provider ?? null,
    organizations,
  };
});

export type AccountOrganization = Awaited<
  ReturnType<typeof getAccount>
>["organizations"][number];

/** The declined organization this person owns and can fix, if any. */
export function findDeclined(organizations: AccountOrganization[]) {
  return organizations.find(
    (org) => org.status === "declined" && org.role === "owner",
  );
}
