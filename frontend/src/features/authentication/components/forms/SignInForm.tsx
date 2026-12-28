"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";

import { signInAction } from "@/actions/auth";
import { useT } from "@/lib/i18n/client";
import { CAPTCHA_ENABLED } from "@/lib/authentication/captcha";

import { SubmitButton } from "@/components/ui/SubmitButton";
import { initialFormState } from "@/lib/form-state";
import { routes } from "@/lib/routes";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { textLink } from "../AuthHeading";

export function SignInForm({ callbackUrl }: { callbackUrl?: string }) {
  const t = useT();
  const [state, formAction] = useActionState(signInAction, initialFormState);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  return (
    // Same spacing as the sign-up form: 20px between fields, 12px inside the captcha + button group, 24px between groups.
    <form action={formAction} noValidate className="grid gap-6">
      {callbackUrl ? (
        <input type="hidden" name="callbackUrl" value={callbackUrl} />
      ) : null}
      {CAPTCHA_ENABLED ? (
        <input
          type="hidden"
          name="captchaToken"
          value={captchaToken ?? ""}
          readOnly
        />
      ) : null}

      <div className="grid gap-5">
        <FormMessage state={state} />
        <Field
          label={t("Email")}
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.fields?.email}
          errors={state.fieldErrors?.email}
        />
        <Field
          label={t("Password")}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          errors={state.fieldErrors?.password}
          showPasswordToggle
          labelAction={
            <Link
              href={routes.forgotPassword}
              className={`text-xs ${textLink}`}
            >
              {t("Forgot password?")}
            </Link>
          }
        />
        <label className="flex w-fit items-center gap-2.5 text-xs text-ink-muted">
          <input
            type="checkbox"
            name="rememberMe"
            defaultChecked
            className="size-4 accent-accent"
          />
          {t("Keep me signed in")}
        </label>
      </div>

      <div className="grid gap-3">
        {CAPTCHA_ENABLED ? (
          <Turnstile
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            // Fill the column so the widget lines up with the inputs and the button.
            options={{ size: "flexible", theme: "light" }}
            onSuccess={setCaptchaToken}
            onExpire={() => setCaptchaToken(null)}
          />
        ) : null}

        <SubmitButton
          pendingLabel={t("Signing in…")}
          disabled={CAPTCHA_ENABLED && !captchaToken}
        >
          {t("Sign in")}
        </SubmitButton>
      </div>
    </form>
  );
}
