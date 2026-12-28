"use client";

import { useActionState } from "react";

import { forgotPasswordAction } from "@/actions/auth";

import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";

export function ForgotPasswordForm() {
  const t = useT();
  const [state, formAction] = useActionState(
    forgotPasswordAction,
    initialFormState,
  );

  return (
    <form action={formAction} noValidate className="grid gap-5">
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
      <SubmitButton pendingLabel={t("Sending link…")} className="mt-1">
        {state.status === "success" ? t("Send another link") : t("Send reset link")}
      </SubmitButton>
    </form>
  );
}
