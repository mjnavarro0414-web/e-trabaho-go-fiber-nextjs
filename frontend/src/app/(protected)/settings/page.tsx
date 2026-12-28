import { whyNotDelete } from "@/features/accounts/delete-account";
import { SessionList } from "@/features/authentication/components/SessionList";
import { ChangePasswordForm } from "@/features/authentication/components/forms/ChangePasswordForm";
import { DeleteAccountForm } from "@/features/authentication/components/forms/DeleteAccountForm";
import { UnblockButton } from "@/features/safety/components/Blocking";
import { getBlockedPeople } from "@/features/safety/blocks";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { getT, pageTitle } from "@/lib/i18n/server";
import { auth } from "@/lib/authentication/auth";
import { getOwnSessions } from "@/lib/authentication/own-sessions";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import Link from "next/link";
import { headers } from "next/headers";

export const instant = false;

export const generateMetadata = pageTitle("Settings");

function Section({
  id,
  title,
  description,
  children,
}: {
  id?: string;
  title: string;
  description: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="grid scroll-mt-24 gap-6 border-t border-line py-10 md:grid-cols-[16rem_1fr] md:gap-10">
      <div>
        <h2 className="font-serif text-xl font-light">{title}</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-muted">
          {description}
        </p>
      </div>
      <div>{children}</div>
    </section>
  );
}

export default async function SettingsPage() {
  const t = await getT();
  const { session, user } = await requireSession();
  const requestHeaders = await headers();

  const [sessions, accounts, blocked, cantDelete] = await Promise.all([
    getOwnSessions(user.id),
    auth.api.listUserAccounts({ headers: requestHeaders }),
    getBlockedPeople(user.id),
    whyNotDelete(user),
  ]);

  const hasPassword = accounts.some(
    (account) => account.providerId === "credential",
  );

  return (
    <>
      <h1 className="mb-6 display text-4xl">{t("Settings")}</h1>

      <Section
        title={t("Language")}
        description={t("Kept on this device. Emails about your bookings come in both languages.")}
      >
        <LanguageSwitch className="border border-ink/35 px-5" />
      </Section>

      <Section
        title={t("Password")}
        description={t("Changing your password signs you out on every other device.")}
      >
        {hasPassword ? (
          <ChangePasswordForm />
        ) : (
          <p className="text-sm text-ink-muted">
            {t("You sign in with a connected account, so there's no password to change.")}
          </p>
        )}
      </Section>

      <Section
        title={t("Sessions")}
        description={t("Devices currently signed in to your account. Sign out any you don't recognize.")}
      >
        <SessionList
          sessions={sessions}
          currentSessionId={session.id}
        />
      </Section>

      <Section
        title={t("Blocked people")}
        description={t("You can't book, message or find each other. They aren't told.")}
      >
        {blocked.length === 0 ? (
          <p className="text-sm text-ink-muted">{t("You haven't blocked anyone.")}</p>
        ) : (
          <ul className="border-t border-line">
            {blocked.map((person) => (
              <li
                key={person.userId}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-line py-4"
              >
                <p className="min-w-0 text-sm break-words">{person.name}</p>
                <UnblockButton personId={person.userId} name={person.name} />
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section
        id="delete-account"
        title={t("Delete account")}
        description={
          t.rich("This can't be undone. See {link}.", {
            link: (
              <Link
                href={`${routes.privacy}#delete`}
                className="text-ink underline decoration-ink/35 underline-offset-4 hover:decoration-ink"
              >
                {t("what we still keep")}
              </Link>
            ),
          })
        }
      >
        {cantDelete ? (
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            {cantDelete === "staff"
              ? t("You help run this site. Ask an owner to change your role to User first, then come back here.")
              : t("Your service profile is suspended, so you can't delete your account yourself. An admin has to do it.")}
          </p>
        ) : (
          <DeleteAccountForm hasPassword={hasPassword} />
        )}
      </Section>
    </>
  );
}
