import Link from "next/link";

import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { SignInForm } from "@/features/authentication/components/forms/SignInForm";
import { say } from "@/lib/i18n/translate";
import { getT, pageTitle } from "@/lib/i18n/server";
import { routes, safeCallbackUrl } from "@/lib/routes";
import { Notice } from "@/components/ui/Notice";
import { SocialSignIn } from "@/features/authentication/components/SocialSignIn";

export const instant = false;

export const generateMetadata = pageTitle("Sign in");

const ERROR_MESSAGES: Record<string, string> = {
  account_not_linked:
    say("An account with this email already exists. Sign in with your email and password instead."),
  rate_limited: say("Too many sign-in attempts. Try again in a few minutes."),
  provider_unavailable:
    say("That sign-in option isn't available. Use your email and password."),
  access_denied: say("Sign-in was cancelled before it finished."),
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function SignInPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const params = await searchParams;
  const callbackUrl =
    typeof params.callbackUrl === "string"
      ? safeCallbackUrl(params.callbackUrl)
      : undefined;
  const error = typeof params.error === "string" ? params.error : undefined;
  const passwordReset = params.reset === "success";
  const accountDeleted = params.deleted === "success";

  return (
    <>
      <AuthHeading
        title={t("Sign in")}
        description={
          callbackUrl
            ? t("Sign in to continue to the page you opened.")
            : t("Welcome back.")
        }
      />
      {passwordReset ? (
        <div className="mb-6">
          <Notice tone="success">
            {t("Password updated. Sign in with your new password.")}
          </Notice>
        </div>
      ) : null}
      {accountDeleted ? (
        <div className="mb-6">
          <Notice tone="success">{t("Your account has been deleted.")}</Notice>
        </div>
      ) : null}
      {error ? (
        <div className="mb-6">
          <Notice tone="error">
            {t(ERROR_MESSAGES[error] ?? "Sign-in didn't finish. Try again.")}
          </Notice>
        </div>
      ) : null}
      <SocialSignIn callbackUrl={callbackUrl} />
      <SignInForm callbackUrl={callbackUrl} />

      <AuthFooter>
        {t("New here?")}{" "}
        <Link href={routes.signUp} className={textLink}>
          {t("Create an account")}
        </Link>
      </AuthFooter>
    </>
  );
}
