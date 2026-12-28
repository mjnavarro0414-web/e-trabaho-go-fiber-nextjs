import { redirect } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { manilaToday } from "@/features/jobs/dates";
import { getClientWork } from "@/features/services/client-dashboard";
import { ClientDashboard } from "@/features/services/components/ClientDashboard";
import { DashboardTabs } from "@/features/services/components/DashboardTabs";
import { pageTitle } from "@/lib/i18n/server";
import { can } from "@/lib/authentication/permissions";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("Client dashboard");

export default async function ClientPage() {
  const { user } = await requireSession();
  const { profile, provider } = await getAccount(user.id);
  if (!profile) redirect(routes.onboarding);
  const today = manilaToday();

  return (
    <>
      {provider && can(user.role, { provider: ["review"] }) ? (
        <DashboardTabs />
      ) : null}
      <ClientDashboard
        name={profile.displayName}
        work={await getClientWork(user.id, today)}
        today={today}
      />
    </>
  );
}
