import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { buttonStyles } from "@/styles/button-styles";
import { ResetPasswordForm } from "@/features/authentication/components/forms/ResetPasswordForm";
import { getT, pageTitle } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import Link from "next/link";

export const instant = false;

export const generateMetadata = pageTitle("Choose a new password");

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Better Auth redirects here from the emailed link with ?token=… or ?error=INVALID_TOKEN.
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const params = await searchParams;
  const token = typeof params.token === "string" ? params.token : undefined;
  const hasError = typeof params.error === "string";

  if (!token || hasError) {
    return (
      <>
        <AuthHeading
          title={t("This link has expired")}
          description={t("Reset links work once and expire after 30 minutes. Request a new one to continue.")}
        />
        <Link
          href={routes.forgotPassword}
          className={buttonStyles({ className: "w-full" })}
        >
          {t("Request a new link")}
        </Link>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title={t("Choose a new password")}
        description={t("After saving, you'll be signed out on every device and can sign in with the new password.")}
      />
      <ResetPasswordForm token={token} />
      <AuthFooter>
        <Link href={routes.signIn} className={textLink}>
          {t("Back to sign in")}
        </Link>
      </AuthFooter>
    </>
  );
}
