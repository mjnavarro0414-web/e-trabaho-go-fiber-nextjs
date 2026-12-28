import { AuthBrand } from "@/features/authentication/components/AuthBrand";
import { SignOutButton } from "@/features/authentication/components/SignOutButton";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { requireSession } from "@/lib/authentication/session";

export const instant = false;

/** Like the sign-in pages: no site nav until the profile is done. */
export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = await requireSession();

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex h-18 shrink-0 items-center justify-between gap-4 px-6 md:px-10">
        <AuthBrand />
        <div className="flex items-center gap-3">
          <span className="hidden text-sm text-ink-subtle sm:inline">
            {user.email}
          </span>
          <LanguageSwitch />
          <SignOutButton />
        </div>
      </header>
      <div className="mx-auto w-full max-w-[80rem] flex-1 px-6 pt-8 pb-16 md:px-10 lg:pt-6 lg:pb-12">
        {children}
      </div>
    </div>
  );
}
