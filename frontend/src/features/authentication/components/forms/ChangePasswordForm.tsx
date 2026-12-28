"use client";

import { useActionState } from "react";

import { changePasswordAction } from "@/actions/account";

import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { FormMessage } from "@/components/ui/Notice";
import { Field } from "@/components/ui/Field";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ChangePasswordForm() {
  const t = useT();
  const [state, formAction] = useActionState(
    changePasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} noValidate className="grid max-w-sm gap-5">
      <FormMessage state={state} />
      <Field
        label={t("Current password")}
        name="currentPassword"
        type="password"
        autoComplete="current-password"
        required
        errors={state.fieldErrors?.currentPassword}
      />
      <Field
        label={t("New password")}
        name="newPassword"
        type="password"
        autoComplete="new-password"
        required
        minLength={8}
        maxLength={128}
        hint={t("At least 8 characters.")}
        errors={state.fieldErrors?.newPassword}
      />
      <Field
        label={t("Confirm new password")}
        name="confirmPassword"
        type="password"
        autoComplete="new-password"
        required
        errors={state.fieldErrors?.confirmPassword}
      />
      <SubmitButton pendingLabel={t("Changing password…")} className="w-fit">
        {t("Change password")}
      </SubmitButton>
    </form>
  );
}
