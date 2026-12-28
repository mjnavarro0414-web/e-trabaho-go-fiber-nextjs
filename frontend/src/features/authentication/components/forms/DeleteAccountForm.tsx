"use client";

import { useActionState, useState } from "react";

import { deleteAccountAction } from "@/actions/account";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { buttonStyles } from "@/styles/button-styles";

/** Says what will be lost before asking for the password. */
export function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const t = useT();
  const [state, formAction] = useActionState(deleteAccountAction, initialFormState);
  const [asking, setAsking] = useState(false);

  if (!asking)
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        className={buttonStyles({ variant: "secondary" })}
      >
        {t("Delete my account")}
      </button>
    );

  const tickError = state.fieldErrors?.understood?.[0];
  return (
    <form action={formAction} noValidate className="grid max-w-md gap-5">
      <ul className="grid list-disc gap-2 pl-5 text-sm leading-relaxed">
        <li>{t("Your profile, posts and messages are removed, for everyone.")}</li>
        <li>
          {t("Your upcoming bookings are called off, and we email the other person.")}
        </li>
        <li>
          {t("Past bookings stay with the other person, without your name, number or address.")}
        </li>
        <li>{t("Reviews you wrote stay, without your name.")}</li>
      </ul>
      <FormMessage state={state} />
      {hasPassword ? (
        <Field
          id="delete-password"
          label={t("Your password")}
          name="password"
          type="password"
          autoComplete="current-password"
          required
          errors={state.fieldErrors?.password}
          showPasswordToggle
        />
      ) : (
        <p className="text-sm leading-relaxed text-ink-muted">
          {t("You don't have a password, so this only works within 15 minutes of signing in.")}
        </p>
      )}
      <div className="grid gap-2">
        <label className="flex items-start gap-3 text-sm leading-relaxed">
          <input
            type="checkbox"
            name="understood"
            required
            aria-invalid={tickError ? true : undefined}
            aria-describedby={tickError ? "understood-error" : undefined}
            className="mt-0.5 size-5 shrink-0 accent-accent"
          />
          {t("I understand this can't be undone.")}
        </label>
        {tickError ? (
          <p id="understood-error" className="text-xs text-danger">
            {tickError}
          </p>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-3">
        <SubmitButton pendingLabel={t("Deleting…")}>{t("Delete for good")}</SubmitButton>
        <button
          type="button"
          onClick={() => setAsking(false)}
          className={buttonStyles({ variant: "secondary" })}
        >
          {t("Keep my account")}
        </button>
      </div>
    </form>
  );
}
