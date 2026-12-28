import Link from "next/link";

import { ResendVerificationForm } from "@/features/authentication/components/forms/ResendVerificationForm";
import { getT, pageTitle } from "@/lib/i18n/server";
import { getPendingVerificationEmail } from "@/lib/authentication/pending-verification";
import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { routes } from "@/lib/routes";

export const instant = false;

export const generateMetadata = pageTitle("Verify your email");

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/**
 * Three ways to land here:
 * 1. After sign-up, or signing in unverified: "check your inbox".
 * 2. From an expired or invalid email link: Better Auth adds ?error=CODE.
 * 3. From a valid link: Better Auth signs the user in, and the (auth)
 *    layout forwards them to the dashboard before this page renders.
 */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const t = await getT();
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;
  const pendingEmail = (await getPendingVerificationEmail()) ?? undefined;

  if (error) {
    const expired = error === "TOKEN_EXPIRED";
    return (
      <>
        <AuthHeading
          title={expired ? t("This link has expired") : t("This link isn't valid")}
          description={t("Verification links expire after 24 hours and stop working once a newer one is sent. Enter your email to get a new link.")}
        />
        <ResendVerificationForm defaultEmail={pendingEmail} />
        <AuthFooter>
          <Link href={routes.signIn} className={textLink}>
            {t("Back to sign in")}
          </Link>
        </AuthFooter>
      </>
    );
  }

  return (
    <>
      <AuthHeading
        title={t("Check your email")}
        description={
          pendingEmail ? (
            t.rich(
              "We sent a verification link to {email}. Open it to finish setting up your account.",
              {
                email: (
                  <span className="font-medium break-all text-ink">{pendingEmail}</span>
                ),
              },
            )
          ) : (
            t("We sent you a verification link. Open it to finish setting up your account.")
          )
        }
      />
      <p className="mb-5 text-sm text-ink-muted">
        {t("Nothing arrived after a few minutes? Check your spam folder, or send a new link.")}
      </p>
      <ResendVerificationForm defaultEmail={pendingEmail} />
      <AuthFooter>
        {t("Already verified?")}{" "}
        <Link href={routes.signIn} className={textLink}>
          {t("Sign in")}
        </Link>
      </AuthFooter>
    </>
  );
}
