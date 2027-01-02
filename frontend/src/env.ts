import { z } from "zod";

import { TURNSTILE_SWITCHED_ON } from "@/lib/authentication/captcha";
import { EMAIL_VERIFICATION_REQUIRED } from "@/lib/authentication/verification";

/**
 * Server-side environment variables, validated once at startup.
 * Never import this file from a Client Component.
 */

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const optionalString = z.preprocess(emptyToUndefined, z.string().optional());

const envSchema = z
  .object({
    NODE_ENV: z
      .enum(["development", "test", "production"])
      .default("development"),

    DATABASE_URL: z.url(),

    BETTER_AUTH_SECRET: z
      .string()
      .min(
        32,
        "Must be at least 32 characters. Generate one with: openssl rand -base64 32",
      ),
    BETTER_AUTH_URL: z.url(),

    // Optional separate backend (lib/api.ts). It is called with a short-lived
    // Better Auth JWT whose audience is AUTH_AUDIENCE.
    API_URL: z.preprocess(emptyToUndefined, z.url().default("http://localhost:8080")),
    AUTH_AUDIENCE: z.preprocess(emptyToUndefined, z.string().default("api")),

    RESEND_API_KEY: optionalString,
    EMAIL_FROM: z.preprocess(
      emptyToUndefined,
      z.string().default("E-Trabaho <onboarding@resend.dev>"),
    ),

    // Shown on the privacy page for questions and requests.
    CONTACT_EMAIL: z.preprocess(emptyToUndefined, z.email().optional()),

    GITHUB_CLIENT_ID: optionalString,
    GITHUB_CLIENT_SECRET: optionalString,
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,

    // Read in the browser too (lib/authentication/captcha.ts); here only to be checked.
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalString,
    TURNSTILE_SECRET_KEY: optionalString,
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && !env.RESEND_API_KEY) {
      ctx.addIssue({
        code: "custom",
        path: ["RESEND_API_KEY"],
        message:
          "Required in production, otherwise verification and reset emails are never sent",
      });
    }

    // A production build tried out on this computer may go without these.
    const { protocol, hostname } = new URL(env.BETTER_AUTH_URL);
    const isPublic =
      env.NODE_ENV === "production" && !["localhost", "127.0.0.1"].includes(hostname);
    const required = (path: keyof typeof env, message: string) =>
      ctx.addIssue({ code: "custom", path: [path], message });

    if (isPublic && protocol !== "https:")
      required("BETTER_AUTH_URL", "A public site must use https, or nobody stays signed in");
    if (isPublic && /@resend\.dev\b/i.test(env.EMAIL_FROM)) {
      // Without email verification only password-reset emails depend on it, so the site may
      // still start, but those emails reach nobody but the Resend account's own inbox.
      if (EMAIL_VERIFICATION_REQUIRED)
        required(
          "EMAIL_FROM",
          "Use an address on your own domain, verified in Resend. The resend.dev address only reaches your own inbox, so nobody else could confirm their email",
        );
      else
        console.warn(
          "⚠️ EMAIL_FROM uses resend.dev: password-reset emails will only reach your own Resend inbox. Use an address on your own domain, verified in Resend.",
        );
    }
    if (TURNSTILE_SWITCHED_ON && isPublic && !env.NEXT_PUBLIC_TURNSTILE_SITE_KEY)
      required(
        "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
        "Required on a public site for the bot check. Get both Turnstile keys from the Cloudflare dashboard",
      );

    const pairs = [
      ["GITHUB_CLIENT_ID", "GITHUB_CLIENT_SECRET"],
      ["GOOGLE_CLIENT_ID", "GOOGLE_CLIENT_SECRET"],
      // While Turnstile is switched off its keys are ignored, so a half-set pair doesn't matter.
      ...(TURNSTILE_SWITCHED_ON
        ? ([["NEXT_PUBLIC_TURNSTILE_SITE_KEY", "TURNSTILE_SECRET_KEY"]] as const)
        : []),
    ] as const;

    for (const [id, secret] of pairs) {
      if (Boolean(env[id]) !== Boolean(env[secret])) {
        ctx.addIssue({
          code: "custom",
          path: [env[id] ? secret : id],
          message: `${id} and ${secret} must be set together`,
        });
      }
    }
  });

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  if (process.env.SKIP_ENV_VALIDATION === "true") {
    return process.env as unknown as Env;
  }

  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    console.error(
      "❌ Invalid environment variables:\n" + z.prettifyError(result.error),
    );
    throw new Error("Invalid environment variables");
  }

  return result.data;
}

export const env = parseEnv();
