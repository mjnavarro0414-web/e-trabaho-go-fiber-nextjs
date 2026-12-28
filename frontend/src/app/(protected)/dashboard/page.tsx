import Link from "next/link";
import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/Notice";
import { findDeclined, getAccount } from "@/features/accounts/account";
import { organizationStatuses, organizationTypes } from "@/features/accounts/types";
import { manilaToday } from "@/features/jobs/dates";
import { getClientWork } from "@/features/services/client-dashboard";
import { ClientDashboard } from "@/features/services/components/ClientDashboard";
import { DashboardTabs } from "@/features/services/components/DashboardTabs";
import { ProviderDashboard } from "@/features/services/components/ProviderDashboard";
import { getProviderWork } from "@/features/services/provider-dashboard";
import { getT, pageTitle } from "@/lib/i18n/server";
import { can } from "@/lib/authentication/permissions";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Dashboard");

export default async function DashboardPage() {
  const t = await getT();
  const { user } = await requireSession();
  const { profile, provider, organizations } = await getAccount(user.id);
  // People who run the system don't need a profile to do their work.
  if (!profile && !can(user.role, { organization: ["review"] }))
    redirect(routes.onboarding);

  const pending = organizations.filter((org) => org.status === "pending");
  const declined = findDeclined(organizations);
  const today = manilaToday();
  const work = provider ? await getProviderWork(user.id, today) : null;
  const clientWork =
    profile && !provider ? await getClientWork(user.id, today) : null;

  return (
    <>
      {pending.map((org) => (
        <div key={org.id} className="mb-8 max-w-xl">
          <Notice tone="success">
            {t("{name} is waiting for approval. An admin will check its details.", {
              name: org.name,
            })}
          </Notice>
        </div>
      ))}
      {declined ? (
        <div className="mb-8 grid max-w-xl justify-items-start gap-4">
          <Notice tone="error">
            {t("{name} was declined: {reason}", {
              name: declined.name,
              reason: declined.reviewNote ?? "",
            })}
          </Notice>
          <Link href={routes.onboarding} className={buttonStyles()}>
            {t("Fix your details")}
          </Link>
        </div>
      ) : null}

      {profile && provider && work ? (
        <>
          {can(user.role, { provider: ["review"] }) ? <DashboardTabs /> : null}
          <ProviderDashboard
            name={profile.displayName}
            provider={provider}
            work={work}
            today={today}
          />
        </>
      ) : profile && clientWork ? (
        <ClientDashboard
          name={profile.displayName}
          work={clientWork}
          today={today}
        />
      ) : (
        <>
          <h1 className="display text-4xl">
            {t("Welcome, {name}", {
              name: profile?.displayName || user.name || user.email,
            })}
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            {t("Signed in as {email}.", { email: user.email })}
          </p>
        </>
      )}

      {organizations.map((org) => (
        <Details
          key={org.id}
          rows={[
            [t(organizationTypes[org.type].nameLabel), org.name],
            [t("Status"), t(organizationStatuses[org.status])],
            [t("Barangay"), org.barangay],
            [t("Contact number"), org.phone],
          ]}
        />
      ))}
    </>
  );
}

function Details({ rows }: { rows: [label: string, value?: string][] }) {
  return (
    <dl className="mt-10 max-w-xl border-t border-line text-sm">
      {rows.map(([label, value]) =>
        value ? (
          <div
            key={label}
            className="grid grid-cols-[10rem_1fr] gap-4 border-b border-line py-3"
          >
            <dt className="text-ink-muted">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}
