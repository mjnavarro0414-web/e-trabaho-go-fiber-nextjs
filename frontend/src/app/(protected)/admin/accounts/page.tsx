import { asc, eq } from "drizzle-orm";
import type { Metadata } from "next";

import { db } from "@/db";
import { organization, profile, user } from "@/db/schema";
import { ReviewForm } from "@/features/accounts/components/ReviewForm";
import { organizationTypes } from "@/features/accounts/types";
import { requirePermission } from "@/lib/authentication/session";
import { formatDate } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = { title: "Account approvals" };

const PAGE_SIZE = 25;

export default async function AccountApprovalsPage() {
  await requirePermission({ organization: ["review"] });

  const waiting = await db
    .select({
      id: organization.id,
      type: organization.type,
      name: organization.name,
      barangay: organization.barangay,
      phone: organization.phone,
      sentAt: organization.updatedAt,
      senderName: profile.displayName,
      senderEmail: user.email,
    })
    .from(organization)
    // Left joins: it stays in the list if its sender deletes their account.
    .leftJoin(user, eq(user.id, organization.createdBy))
    .leftJoin(profile, eq(profile.userId, user.id))
    .where(eq(organization.status, "pending"))
    .orderBy(asc(organization.updatedAt))
    .limit(PAGE_SIZE);

  return (
    <>
      <h1 className="display text-4xl">Account approvals</h1>
      <p className="mt-2 mb-8 text-sm text-ink-muted">
        Confirm the person works for the company or office before you approve.
        Oldest first, up to {PAGE_SIZE} at a time.
      </p>

      {waiting.length === 0 ? (
        <p className="border-y border-line py-10 text-center text-sm text-ink-muted">
          No companies or offices are waiting.
        </p>
      ) : (
        <ul className="border-t border-line">
          {waiting.map((org) => (
              <li
                key={org.id}
                className="grid gap-6 border-b border-line py-6 md:grid-cols-[1fr_18rem]"
              >
                <div className="min-w-0">
                  <p className="label text-ink-muted">
                    {organizationTypes[org.type].label}
                  </p>
                  <h2 className="mt-2 font-serif text-2xl font-light break-words">
                    {org.name}
                  </h2>
                  <p className="mt-2 text-sm break-words text-ink-muted">
                    {[org.senderName, org.senderEmail]
                      .filter(Boolean)
                      .join(", ") || "Sender deleted their account"}
                    <br />
                    {org.phone}, {org.barangay}
                    <br />
                    Sent {formatDate(org.sentAt)}
                  </p>
                </div>
                <ReviewForm organizationId={org.id} name={org.name} />
              </li>
          ))}
        </ul>
      )}
    </>
  );
}
