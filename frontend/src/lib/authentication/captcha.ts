/**
 * Whether the sign-in and sign-up forms ask Cloudflare Turnstile to check for bots.
 *
 * On as soon as NEXT_PUBLIC_TURNSTILE_SITE_KEY is set (with TURNSTILE_SECRET_KEY; env.ts wants
 * both or neither, and both on a public site). The site key is built into the pages, so build
 * again after changing it. Rate limits on both forms stay on either way.
 *
 * The answer is checked in bot-check.ts, not by Better Auth's captcha plugin: that one only sees
 * requests to /api/auth/*, and these forms use server actions.
 */
// Turnstile is switched off for now, even where its keys are set. Set back to true to turn it on.
export const TURNSTILE_SWITCHED_ON = false;

export const CAPTCHA_ENABLED =
  TURNSTILE_SWITCHED_ON && Boolean(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY);
