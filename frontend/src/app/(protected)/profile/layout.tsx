import { BadgeCheck } from "lucide-react";
import { redirect } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { ProfileTabs } from "@/features/profile/components/ProfileTabs";
import { inTagalog } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

const dateFormat = new Intl.DateTimeFormat("en-PH", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Manila",
});

export default async function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getT();
  const { user } = await requireSession();
  const { profile, provider } = await getAccount(user.id);
  if (!profile) redirect(routes.onboarding);

  const initials = profile.displayName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");

  return (
    <>
      <header className="flex flex-wrap items-center gap-6 pb-8">
        <div
          aria-hidden="true"
          className="grid size-20 shrink-0 place-items-center border border-line bg-[var(--art-wall)] font-serif text-3xl font-light"
        >
          {initials}
        </div>
        <div className="min-w-0">
          <h1 className="display text-4xl break-words">{profile.displayName}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {t("Barangay {barangay} · Member since {month}", {
              barangay: profile.barangay,
              month: inTagalog(dateFormat.format(profile.createdAt), t),
            })}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            <Tag>{t("Client")}</Tag>
            {provider ? <Tag>{t("Service provider")}</Tag> : null}
            {provider?.verifiedAt ? (
              <Tag tone="verified">
                <BadgeCheck size={14} aria-hidden="true" /> {t("Verified")}
              </Tag>
            ) : null}
          </ul>
        </div>
      </header>
      <ProfileTabs />
      <div className="pt-10">{children}</div>
    </>
  );
}

function Tag({
  tone,
  children,
}: {
  tone?: "verified";
  children: React.ReactNode;
}) {
  return (
    <li
      className={
        tone === "verified"
          ? "inline-flex items-center gap-1.5 bg-[var(--art-leaf)] px-2 py-1 font-mono text-xs uppercase"
          : "inline-flex items-center border border-line px-2 py-1 font-mono text-xs text-ink-muted uppercase"
      }
    >
      {children}
    </li>
  );
}
