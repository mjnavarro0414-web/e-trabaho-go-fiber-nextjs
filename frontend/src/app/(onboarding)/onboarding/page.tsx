import { redirect } from "next/navigation";

import { Notice } from "@/components/ui/Notice";
import { findDeclined, getAccount } from "@/features/accounts/account";
import { OnboardingForm } from "@/features/accounts/components/OnboardingForm";
import { OrganizationFixForm } from "@/features/accounts/components/OrganizationFixForm";
import { AuthHeading } from "@/features/authentication/components/AuthHeading";
import { getCategories } from "@/features/services/providers";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("Set up your account");

export default async function OnboardingPage() {
  const t = await getT();
  const { user } = await requireSession();
  const { profile, organizations } = await getAccount(user.id);
  const declined = findDeclined(organizations);
  if (profile && !declined) redirect(routes.dashboard);

  if (declined)
    return (
      <main className="mx-auto max-w-xl lg:pt-10">
        <AuthHeading title={t("Fix your details")} />
        <div className="mb-8">
          <Notice tone="error">
            {t("{name} was declined: {reason}", {
              name: declined.name,
              reason: declined.reviewNote ?? "",
            })}
          </Notice>
        </div>
        <OrganizationFixForm organization={declined} />
      </main>
    );

  return (
    <OnboardingForm defaultName={user.name} categories={await getCategories()} />
  );
}
