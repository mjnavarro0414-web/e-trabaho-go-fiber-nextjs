"use client";

import { useActionState } from "react";

import { handleReportAction } from "@/actions/safety";
import { FormMessage } from "@/components/ui/Notice";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { buttonStyles } from "@/styles/button-styles";

/** Closes a report. It doesn't do anything to the person by itself. */
export function HandleReport({ reportId, about }: { reportId: string; about: string }) {
  const t = useT();
  const [state, action, pending] = useActionState(
    handleReportAction,
    initialFormState,
  );
  return (
    <form action={action} noValidate className="grid gap-3">
      <FormMessage state={state} />
      <input type="hidden" name="reportId" value={reportId} />
      <TextArea
        id={`note-${reportId}`}
        label={t("Note")}
        name="adminNote"
        rows={2}
        maxLength={500}
        hint={t("Optional. Only admins can read it.")}
        defaultValue={state.fields?.adminNote}
        errors={state.fieldErrors?.adminNote}
      />
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          name="outcome"
          value="acted"
          disabled={pending}
          aria-label={`Action taken: ${about}`}
          className={buttonStyles({ size: "sm" })}
        >
          {t("Action taken")}
        </button>
        <button
          type="submit"
          name="outcome"
          value="dismissed"
          disabled={pending}
          aria-label={`No action needed: ${about}`}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          {t("No action needed")}
        </button>
      </div>
    </form>
  );
}
