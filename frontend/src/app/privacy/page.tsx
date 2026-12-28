import type { Metadata } from "next";
import Link from "next/link";

import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { env } from "@/env";
import { formatDay } from "@/features/jobs/dates";
import { getT } from "@/lib/i18n/server";
import { enabledSocialProviders } from "@/lib/authentication/auth";
import { CAPTCHA_ENABLED } from "@/lib/authentication/captcha";
import { getSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";

export const instant = false;

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("Privacy"),
    description: t("What {app} keeps about you, who can see it and how to delete it.", {
      app: siteConfig.name,
    }),
  };
}

/** Change this whenever the text below changes. */
const UPDATED = "2026-12-28";

const link = "text-ink underline decoration-ink/35 underline-offset-4 hover:decoration-ink";

function Section({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className="grid scroll-mt-24 gap-5 border-t border-line py-10 md:grid-cols-[16rem_1fr] md:gap-10"
    >
      <h2 className="font-serif text-2xl font-light">{title}</h2>
      <div className="grid max-w-2xl gap-4 leading-relaxed text-ink-muted">
        {children}
      </div>
    </section>
  );
}

const List = ({ children }: { children: React.ReactNode }) => (
  <ul className="grid list-disc gap-3 pl-5">{children}</ul>
);

const Term = ({ children }: { children: React.ReactNode }) => (
  <strong className="font-medium text-ink">{children}</strong>
);

const socialNames = { google: "Google", github: "GitHub" } as const;

/** Every line describes what the code does; keep the two in step. */
export default async function PrivacyPage() {
  const t = await getT();
  const session = await getSession();
  const social = enabledSocialProviders.map((name) => socialNames[name]).join(t(" or "));
  const contact = env.CONTACT_EMAIL;

  return (
    <>
      <SiteHeader signedIn={session !== null} />
      <main id="top" className="mx-auto max-w-[80rem] px-6 pt-28 md:px-10 md:pt-36">
        <h1 className="display text-5xl md:text-6xl">{t("Your privacy")}</h1>
        <p className="mt-6 mb-14 max-w-xl leading-relaxed text-ink-muted">
          {t("What {app} keeps about you, who can see it, and how to delete it. {app} is an independent project, not an official website of the municipal government. Last updated {day}.", {
            app: siteConfig.name,
            day: formatDay(UPDATED, t),
          })}
        </p>

        <Section title={t("What we keep")}>
          <List>
            <li>
              <Term>{t("Your account:")}</Term>{" "}
              {t("your email address, and your password in a scrambled form nobody can read.")}
              {social
                ? ` ${t("If you sign in with {social}, we get your name, email address and picture from them.", { social })}`
                : ""}
            </li>
            <li>
              <Term>{t("Your profile:")}</Term> {t("your name, mobile number and barangay. Service providers add their work, experience and free times.")}
            </li>
            <li>
              <Term>{t("What you do here:")}</Term> {t("your posts, bookings, messages and reviews, and anyone you block or report. A booking can include an exact address.")}
            </li>
            <li>
              <Term>{t("Companies and offices:")}</Term> {t("the name, contact number, barangay, address and email you give when you register one.")}
            </li>
            <li>
              <Term>{t("Your devices:")}</Term> {t("the internet address and browser of each device you sign in with, so you can spot one that isn't yours.")}
            </li>
          </List>
          <p>
            {t("We use all this to run your account, connect clients with service providers, and keep people safe. We don't sell it, show ads or track you on other websites.")}
          </p>
        </Section>

        <Section title={t("Who can see it")}>
          <List>
            <li>
              <Term>{t("Anyone, even without an account:")}</Term> {t("your open posts, with your name, barangay and any rating as a service provider.")}
            </li>
            <li>
              <Term>{t("People with an account:")}</Term> {t("a service provider's profile and reviews.")}
            </li>
            <li>
              <Term>{t("The person you book, or who books you:")}</Term> {t("your name and what you wrote. Mobile numbers are shared only after the booking is accepted, and so is the client's exact address.")}
            </li>
            <li>
              <Term>{t("The person you message:")}</Term> {t("your messages. If one of you reports the conversation, admins can read its last 20 messages up to the report.")}
            </li>
            <li>
              <Term>{t("Admins:")}</Term> {t("reports, bookings and reviews, the contact details of service providers, companies and offices, and the list of accounts.")}
            </li>
          </List>
        </Section>

        <Section title={t("Other services we use")}>
          <List>
            <li>
              <Term>Neon</Term> {t("stores our database.")}
            </li>
            <li>
              <Term>Resend</Term> {t("sends our emails. They never include a mobile number, an exact address or what a message says.")}
            </li>
            <li>
              <Term>Have I Been Pwned</Term> {t("tells us if a new password has leaked before. It gets five characters of a scrambled copy, never the password.")}
            </li>
            {social ? (
              <li>
                <Term>{social}</Term>{t(", only if you choose to sign in that way.")}
              </li>
            ) : null}
            {CAPTCHA_ENABLED ? (
              <li>
                <Term>Cloudflare Turnstile</Term> {t("checks that a person is signing in or signing up.")}
            </li>
            ) : null}
          </List>
          <p>{t("They may store information outside the Philippines.")}</p>
        </Section>

        <Section title={t("Cookies")}>
          <p>
            {t("We only use cookies the site needs: to keep you signed in, and to remember your language, which email address is waiting to be verified, and how admins set up their menu.")}
          </p>
        </Section>

        <Section id="delete" title={t("Deleting your account")}>
          <p>
            {t.rich("We keep your information while you have an account. You can delete it yourself in {settings}. Your profile, posts and messages are removed right away, and your upcoming bookings are called off. This is what stays, without your name:", {
              settings: (
                <Link href={`${routes.settings}#delete-account`} className={link}>
                  {t("Settings")}
                </Link>
              ),
            })}
          </p>
          <List>
            <li>
            {t("Past bookings, for the other person's records: the kind of work, date, barangay, price and result. If you were the client, your description and address are erased.")}
          </li>
            <li>{t("Reviews you wrote, and the ratings you were given.")}</li>
            <li>
            {t("Reports you made or that were about you, as they were written. Those words may mention you.")}
          </li>
          </List>
          <p>
            {contact
              ? t("If your service profile is suspended, or you help run the site, contact us to delete your account.")
              : t("If your service profile is suspended, or you help run the site, an admin has to delete your account.")}{" "}
            {t("Copies in database backups last a little longer.")}
          </p>
        </Section>

        <Section id="contact" title={t("Your rights")}>
          <p>
            {t("Under the Data Privacy Act of 2012 you can ask what we keep about you, have it corrected or deleted, get a copy, or object to how we use it. Most of it you can see and change in your profile.")}
          </p>
          {contact ? (
            <p>
              {t.rich("For anything else, write to {email}.", {
                email: (
                  <a href={`mailto:${contact}`} className={link}>
                    {contact}
                  </a>
                ),
              })}
            </p>
          ) : null}
          <p>
            {t.rich("If you think we handled your information wrongly, you can also complain to the {commission}.", {
              commission: (
                <a href="https://privacy.gov.ph" className={link}>
                  National Privacy Commission
                </a>
              ),
            })}
          </p>
        </Section>
      </main>
      <SiteFooter />
    </>
  );
}
