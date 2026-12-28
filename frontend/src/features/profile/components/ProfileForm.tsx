"use client";

import { useActionState } from "react";

import { updateProfileAction } from "@/actions/profile";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

export function ProfileForm({
  profile,
}: {
  profile: { displayName: string; barangay: string; phone: string };
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    updateProfileAction,
    initialFormState,
  );
  const value = (name: keyof typeof profile) =>
    state.fields?.[name] ?? profile[name];

  return (
    <form action={formAction} noValidate className="grid gap-5">
      <FormMessage state={state} />
      <Field
        label={t("Your name")}
        name="displayName"
        autoComplete="name"
        required
        maxLength={100}
        defaultValue={value("displayName")}
        errors={state.fieldErrors?.displayName}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Field
          label={t("Barangay")}
          name="barangay"
          required
          maxLength={100}
          defaultValue={value("barangay")}
          errors={state.fieldErrors?.barangay}
        />
        <Field
          label={t("Contact number")}
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          hint={t("Shared with a provider only after they accept your booking.")}
          defaultValue={value("phone")}
          errors={state.fieldErrors?.phone}
        />
      </div>
      <SubmitButton pendingLabel={t("Saving…")} className="w-fit">
        {t("Save details")}
      </SubmitButton>
    </form>
  );
}
