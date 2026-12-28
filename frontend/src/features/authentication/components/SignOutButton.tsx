import { getT } from "@/lib/i18n/server";
import { signOutAction } from "@/actions/auth";
import { SubmitButton } from "@/components/ui/SubmitButton";

export async function SignOutButton() {
  const t = await getT();
  return (
    <form action={signOutAction}>
      <SubmitButton variant="ghost" size="sm" pendingLabel={t("Signing out…")}>
        {t("Sign out")}
      </SubmitButton>
    </form>
  );
}
