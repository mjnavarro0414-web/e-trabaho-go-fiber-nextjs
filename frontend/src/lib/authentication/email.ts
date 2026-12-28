import { after } from "next/server";
import { Resend } from "resend";

import { env } from "@/env";

import { tl } from "@/lib/i18n/tl";
import { createT, english, type T } from "@/lib/i18n/translate";
import { siteConfig } from "@/lib/site";
import { routes } from "../routes";

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

type Email = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

function logEmail({ to, subject, text }: Email) {
  console.info(`\n[email] to: ${to}\n[email] subject: ${subject}\n${text}\n`);
}

export async function sendEmail(email: Email) {
  if (!resend) {
    // Development fallback: env.ts refuses to boot in production without RESEND_API_KEY.
    logEmail(email);
    return;
  }

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    ...email,
  });

  if (error) {
    if (env.NODE_ENV !== "production") {
      // Common in development: Resend's test mode only delivers to your own address
      // until you verify a domain. Print the email so the link is still usable.
      console.warn(
        `[email] Resend rejected the email: ${error.message}\n[email] Printing it instead:`,
      );
      logEmail(email);
      return;
    }
    throw new Error(
      `[email] Failed to send "${email.subject}" to ${email.to}: ${error.message}`,
    );
  }
}

/**
 * Sends an email after the response is returned.
 *
 * Responding before the email provider answers keeps response times identical
 * whether or not an account exists (no user enumeration through timing), and
 * `after()` keeps the serverless function alive until the email is sent.
 */
export function sendEmailInBackground(email: Email) {
  const task = () =>
    sendEmail(email).catch((error: unknown) => {
      console.error(error);
    });

  try {
    after(task);
  } catch {
    // Outside a request scope (scripts, tests): send immediately.
    void task();
  }
}

/* ─── Templates ──────────────────────────────────────────────────── */

const escapeHtml = (value: string) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

function layout({
  heading,
  body,
  action,
  url,
  footer,
  t,
}: {
  heading: string;
  body: string;
  action: string;
  url: string;
  footer: string;
  t: T;
}) {
  const safeUrl = escapeHtml(url);
  return `<!doctype html>
<html lang="${t.language}">
  <body style="margin:0;padding:32px 16px;background:#eef1f4;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#14202b;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;margin:0 auto;background:#ffffff;border-radius:8px;">
      <tr><td style="padding:32px;">
        <p style="margin:0 0 24px;font-size:14px;font-weight:600;">${escapeHtml(siteConfig.name)}</p>
        <h1 style="margin:0 0 12px;font-size:22px;line-height:1.3;">${heading}</h1>
        <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4a5866;">${body}</p>
        <a href="${safeUrl}" style="display:inline-block;padding:12px 20px;background:#0b5d52;color:#ffffff;text-decoration:none;border-radius:6px;font-size:15px;font-weight:600;">${action}</a>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5a6875;">${footer}</p>
        <p style="margin:16px 0 0;font-size:12px;line-height:1.6;color:#5a6875;word-break:break-all;">${t("If the button doesn't work, paste this link into your browser:")}<br>${safeUrl}</p>
      </td></tr>
    </table>
  </body>
</html>`;
}

const app = siteConfig.name;

type Person = { to: string; name: string; /** The reader's language. */ t: T };

/** Emails to the person using the site right now are in their language. */
export function verificationEmail({ to, name, url, t }: Person & { url: string }): Email {
  const expires = t(
    "This link expires in 24 hours. If you didn't create an account, you can ignore this email.",
  );
  return {
    to,
    subject: t("Verify your email for {app}", { app }),
    html: layout({
      heading: t("Verify your email"),
      body: name
        ? t(
            "Hi {name}, confirm this is your email address to finish setting up your account.",
            { name: escapeHtml(name) },
          )
        : t("Confirm this is your email address to finish setting up your account."),
      action: t("Verify email"),
      url,
      footer: expires,
      t,
    }),
    text: `${t("Verify your email for {app}", { app })}:\n${url}\n\n${expires}`,
  };
}

export function resetPasswordEmail({ to, name, url, t }: Person & { url: string }): Email {
  const expires = t(
    "This link expires in 30 minutes and can be used once. If you didn't ask for a reset, your password is unchanged and you can ignore this email.",
  );
  return {
    to,
    subject: t("Reset your {app} password", { app }),
    html: layout({
      heading: t("Reset your password"),
      body: name
        ? t(
            "Hi {name}, we received a request to reset your password. Choose a new one using the button below.",
            { name: escapeHtml(name) },
          )
        : t(
            "We received a request to reset your password. Choose a new one using the button below.",
          ),
      action: t("Reset password"),
      url,
      footer: expires,
      t,
    }),
    text: `${t("Reset your {app} password", { app })}:\n${url}\n\n${expires}`,
  };
}

export function passwordChangedEmail({ to, name, t }: Person): Email {
  const url = `${env.BETTER_AUTH_URL}${routes.forgotPassword}`;
  const changed = name
    ? t(
        "Hi {name}, the password for your account was just changed and other devices were signed out.",
        { name },
      )
    : t("The password for your account was just changed and other devices were signed out.");
  const footer = t("If this was you, no action is needed. If not, reset your password now.");
  return {
    to,
    subject: t("Your {app} password was changed", { app }),
    html: layout({
      heading: t("Your password was changed"),
      body: escapeHtml(changed),
      action: t("Secure my account"),
      url,
      footer,
      t,
    }),
    text: `${changed}\n\n${footer}\n${url}`,
  };
}

export function accountDeletedEmail({ to, t }: Omit<Person, "name">): Email {
  const url = `${env.BETTER_AUTH_URL}${routes.privacy}`;
  const body = t(
    "Your profile, posts and messages are gone, and any upcoming bookings were called off. This can't be undone.",
  );
  const subject = t("Your {app} account was deleted", { app });
  const footer = t("This is the last email about this account.");
  return {
    to,
    subject,
    html: layout({
      heading: t("Your account was deleted"),
      body,
      action: t("What we still keep"),
      url,
      footer,
      t,
    }),
    text: `${subject}. ${body}\n\n${t("What we still keep")}: ${url}\n\n${footer}`,
  };
}

const tagalog = createT("tl", tl);

/**
 * A short notice with one button, in English and then Tagalog: it goes to the
 * other person, and the site doesn't know which one they read. `write` gives
 * plain text.
 */
export function noticeEmail({
  to,
  path,
  write,
}: {
  to: string;
  /** Page on this site the button opens. */
  path: string;
  /** The heading is also the subject. */
  write: (t: T) => { heading: string; body: string; action: string };
}): Email {
  const url = `${env.BETTER_AUTH_URL}${path}`;
  const both = [english, tagalog].map((t) => ({
    ...write(t),
    language: t.language,
    footer: t("You got this because of your {app} account.", { app }),
  }));
  const [en, other] = [both[0]!, both[1]!];
  return {
    to,
    // Names people typed end up here, and a subject is always one line.
    subject: `${en.heading} / ${other.heading}`.replace(/\s+/g, " "),
    html: layout({
      heading: escapeHtml(en.heading),
      body: `${escapeHtml(en.body)}</p>
        <p lang="tl" style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#4a5866;"><strong style="color:#14202b;">${escapeHtml(other.heading)}</strong><br>${escapeHtml(other.body)}`,
      action: escapeHtml(`${en.action} / ${other.action}`),
      url,
      footer: `${en.footer}<br><span lang="tl">${other.footer}</span>`,
      t: english,
    }),
    text: both
      .map(
        ({ heading, body, action, footer }) =>
          `${heading}\n\n${body}\n\n${action}: ${url}\n\n${footer}`,
      )
      .join("\n\n---\n\n"),
  };
}
