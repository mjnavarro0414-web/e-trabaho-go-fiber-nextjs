import { PageTabs } from "@/components/ui/PageTabs";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";

/**
 * Switches sides, for people who run the site and also offer services. Everyone
 * else has the client dashboard in their account menu (MemberNav).
 */
export async function DashboardTabs() {
  const t = await getT();
  return (
    <div className="mb-8">
      <PageTabs
        label={t("Dashboard")}
        tabs={[
          { href: routes.dashboard, label: t("As a service provider") },
          { href: routes.client, label: t("As a client") },
        ]}
      />
    </div>
  );
}
