"use client";

import { useActionState, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { Check } from "lucide-react";

import { signUpAction } from "@/actions/auth";
import { useT } from "@/lib/i18n/client";
import { CAPTCHA_ENABLED } from "@/lib/authentication/captcha";

import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

const MIN_PASSWORD_LENGTH = 8;

/** Counts down to the minimum length while the password is typed. */
function PasswordHint({ length }: { length: number }) {
  const t = useT();
  const missing = MIN_PASSWORD_LENGTH - length;

  if (length === 0)
    return t("At least 8 characters, and not found in known data breaches.");
  if (missing > 0)
    return t(
      missing === 1 ? "{n} more character needed." : "{n} more characters needed.",
      { n: missing },
    );
  return (
    <span className="flex items-center gap-1.5 text-ink">
      <Check aria-hidden="true" className="size-3.5 shrink-0" />
      {t("Long enough. Next we check it for data breaches.")}
    </span>
  );
}

export function SignUpForm() {
  const t = useT();
  const [state, formAction] = useActionState(signUpAction, initialFormState);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [passwordLength, setPasswordLength] = useState(0);

  return (
    // Spacing scale: 20px between fields, 12px inside the captcha + button group, 24px between the groups.
    <form
      action={formAction}
      // React resets the form after each submit, which empties the password.
      onReset={() => setPasswordLength(0)}
      noValidate
      className="grid gap-6"
    >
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
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          maxLength={128}
          hint={<PasswordHint length={passwordLength} />}
          onChange={(event) => setPasswordLength(event.target.value.length)}
          errors={state.fieldErrors?.password}
          showPasswordToggle
        />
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
          pendingLabel={t("Creating account…")}
          disabled={CAPTCHA_ENABLED && !captchaToken}
        >
          {t("Create account")}
        </SubmitButton>
      </div>
    </form>
  );
}
