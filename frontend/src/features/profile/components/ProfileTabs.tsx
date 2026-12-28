import { PageTabs } from "@/components/ui/PageTabs";
import { say } from "@/lib/i18n/translate";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";

const tabs = [
  { href: routes.profile, label: say("As a client") },
  { href: routes.profileProvider, label: say("As a service provider") },
] as const;

export async function ProfileTabs() {
  const t = await getT();
  return <PageTabs label={t("Profile")} tabs={tabs.map((tab) => ({ ...tab, label: t(tab.label) }))} />;
}
