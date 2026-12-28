import {
  AuthFooter,
  AuthHeading,
  textLink,
} from "@/features/authentication/components/AuthHeading";
import { SignUpForm } from "@/features/authentication/components/forms/SignUpForm";
import { SocialSignIn } from "@/features/authentication/components/SocialSignIn";
import { getT, pageTitle } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import Link from "next/link";

// The layout redirects signed-in people away, which stops this page from rendering; without
// this, Next's dev check for an "instant" navigation reports an error on every such redirect.
export const instant = false;

export const generateMetadata = pageTitle("Create account");

export default async function SignUpPage() {
  const t = await getT();
  return (
    <>
      <AuthHeading
        title={t("Create an account")}
        description={t("One account to offer a service, hire someone or apply for a job.")}
      />
      <SocialSignIn />
      <SignUpForm />
      <p className="mt-4 text-xs leading-relaxed text-ink-muted">
        {t.rich("See {link} and who can see it.", {
          link: (
            <Link href={routes.privacy} className={textLink}>
              {t("what we keep about you")}
            </Link>
          ),
        })}
      </p>
      <AuthFooter>
        {t("Already have an account?")}{" "}
        <Link href={routes.signIn} className={textLink}>
          {t("Sign in")}
        </Link>
      </AuthFooter>
    </>
  );
}
