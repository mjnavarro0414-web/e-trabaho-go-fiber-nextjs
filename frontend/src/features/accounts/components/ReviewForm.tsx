"use client";

import { useActionState } from "react";

import { reviewOrganizationAction } from "@/actions/accounts";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

export function ReviewForm({
  organizationId,
  name,
}: {
  organizationId: string;
  name: string;
}) {
  const t = useT();
  const [approval, approve] = useActionState(
    reviewOrganizationAction,
    initialFormState,
  );
  const [refusal, decline] = useActionState(
    reviewOrganizationAction,
    initialFormState,
  );

  return (
    <div className="grid content-start gap-4">
      <FormMessage state={approval} />
      <form action={approve}>
        <input type="hidden" name="organizationId" value={organizationId} />
        <input type="hidden" name="decision" value="approved" />
        <SubmitButton size="sm" pendingLabel={t("Saving…")} aria-label={`Approve ${name}`}>
          {t("Approve")}
        </SubmitButton>
      </form>

      <details open={refusal.status === "error" || undefined}>
        <summary className="cursor-pointer text-sm text-ink-muted hover:text-ink">
          {t("Decline")}
        </summary>
        <form action={decline} noValidate className="mt-3 grid gap-3">
          <FormMessage state={refusal} />
          <input type="hidden" name="organizationId" value={organizationId} />
          <input type="hidden" name="decision" value="declined" />
          <Field
            id={`note-${organizationId}`}
            label={t("What to fix")}
            name="reviewNote"
            required
            maxLength={300}
            hint={t("They will see this.")}
            errors={refusal.fieldErrors?.reviewNote}
          />
          <SubmitButton
            variant="secondary"
            size="sm"
            pendingLabel={t("Saving…")}
            className="w-fit"
          >
            {t("Decline")}
          </SubmitButton>
        </form>
      </details>
    </div>
  );
}
