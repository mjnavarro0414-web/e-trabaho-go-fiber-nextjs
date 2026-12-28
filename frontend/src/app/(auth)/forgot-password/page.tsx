import Link from "next/link";

import { ForgotPasswordForm } from "@/features/authentication/components/forms/ForgotPasswordForm";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { getT, pageTitle } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("Reset password");

export default async function ForgotPasswordPage() {
  const t = await getT();
  return (
    <>
      <AuthHeading
        title={t("Reset your password")}
        description={t("Enter the email you signed up with and we'll send you a link to choose a new password.")}
      />
      <ForgotPasswordForm />
      <AuthFooter>
        {t("Remembered it?")}{" "}
        <Link href={routes.signIn} className={textLink}>
          {t("Back to sign in")}
        </Link>
      </AuthFooter>
    </>
  );
}
