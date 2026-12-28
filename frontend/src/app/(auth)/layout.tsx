import Link from "next/link";
import { redirect } from "next/navigation";

import { AuthAside } from "@/features/authentication/components/AuthAside";
import { AuthBrand } from "@/features/authentication/components/AuthBrand";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { getT } from "@/lib/i18n/server";
import { homeFor } from "@/lib/authentication/home";
import { getSession } from "@/lib/authentication/session";
import { EMAIL_VERIFICATION_REQUIRED } from "@/lib/authentication/verification";
import { routes } from "@/lib/routes";

export const instant = false;

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();
  // Real session check (not just the cookie), so a stale cookie can't cause a redirect loop.
  const session = await getSession();

  if (session) redirect(homeFor(session.user.role));

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-18 shrink-0 items-center justify-between px-6 md:px-10">
        <AuthBrand />
        <div className="flex items-center gap-5">
          <LanguageSwitch />
        <Link
          href={routes.jobs}
          className="py-2.5 font-mono text-xs font-medium text-ink-muted uppercase transition-colors hover:text-ink"
        >
          {t("Job board")}
        </Link>
        </div>
      </header>
      {/* The form, with a framed drawing beside it on wide screens. */}
      <div className="mx-auto grid w-full max-w-[80rem] flex-1 gap-12 px-6 pt-8 pb-16 max-lg:content-start md:px-10 lg:grid-cols-2 lg:gap-16 lg:pt-6 lg:pb-12">
        <main className="mx-auto w-full max-w-96 self-center">{children}</main>
        <AuthAside verifyEmail={EMAIL_VERIFICATION_REQUIRED} />
      </div>
    </div>
  );
}
