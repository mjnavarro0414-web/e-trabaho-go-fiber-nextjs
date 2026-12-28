"use client";

import { useActionState } from "react";

import { fixOrganizationAction } from "@/actions/accounts";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

import { organizationTypes, type OrganizationType } from "../types";

export function OrganizationFixForm({
  organization,
}: {
  organization: {
    id: string;
    type: OrganizationType;
    name: string;
    barangay: string;
    phone: string;
  };
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    fixOrganizationAction,
    initialFormState,
  );

  return (
    <form action={formAction} noValidate className="grid max-w-xl gap-5">
      <FormMessage state={state} />
      <input type="hidden" name="organizationId" value={organization.id} />
      <Field
        label={organizationTypes[organization.type].nameLabel}
        name="organizationName"
        autoComplete="organization"
        required
        maxLength={100}
        defaultValue={state.fields?.organizationName ?? organization.name}
        errors={state.fieldErrors?.organizationName}
      />
      <Field
        label={t("Barangay")}
        name="barangay"
        required
        maxLength={100}
        defaultValue={state.fields?.barangay ?? organization.barangay}
        errors={state.fieldErrors?.barangay}
      />
      <Field
        label={t("Contact number")}
        name="phone"
        type="tel"
        autoComplete="tel"
        required
        defaultValue={state.fields?.phone ?? organization.phone}
        errors={state.fieldErrors?.phone}
      />
      <SubmitButton pendingLabel={t("Saving…")} className="w-fit">
        {t("Send for approval")}
      </SubmitButton>
    </form>
  );
}
