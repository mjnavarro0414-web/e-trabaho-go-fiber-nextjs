import "server-only";

import { env } from "@/env";
import type { FormState } from "@/lib/form-state";
import { say } from "@/lib/i18n/translate";

import { CAPTCHA_ENABLED } from "./captcha";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Asks Cloudflare whether the form's Turnstile answer is real. Returns what to
 * show when it isn't, or null to go on. If Cloudflare can't be reached the
 * answer is no: otherwise blocking that request would be a way past the check.
 */
export async function botCheckError(
  formData: FormData,
  fields?: Record<string, string>,
): Promise<FormState | null> {
  if (!CAPTCHA_ENABLED) return null;

  const token = formData.get("captchaToken");
  if (typeof token === "string" && token !== "") {
    try {
      const response = await fetch(VERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ secret: env.TURNSTILE_SECRET_KEY, response: token }),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      const result = (await response.json()) as {
        success?: boolean;
        "error-codes"?: string[];
      };
      if (result.success === true) return null;
      console.warn("[bot-check] refused", result["error-codes"]);
    } catch (error) {
      console.error("[bot-check] could not reach Cloudflare", error);
    }
  }

  return {
    status: "error",
    message: say("We couldn't confirm you're not a bot. Wait for the check to finish, then try again."),
    fields,
  };
}
