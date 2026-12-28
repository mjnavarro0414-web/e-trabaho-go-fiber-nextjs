"use client";

import { useActionState } from "react";

import { reportAction } from "@/actions/safety";
import { FormMessage, Notice } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

import { REPORT_REASONS, reportReasons } from "../types";

export function ReportForm({
  target,
  name,
  isBlocked,
}: {
  /** Where they are coming from, like { booking: "…" }. */
  target: Record<string, string>;
  name: string;
  isBlocked: boolean;
}) {
  const t = useT();
  const [state, action] = useActionState(reportAction, initialFormState);
  const { fields, fieldErrors } = state;
  if (state.status === "success")
    return (
      <Notice tone="success">
        {t("Your report is sent. An admin will look at it. We won't tell {name}.", { name })}
      </Notice>
    );

  return (
    <form action={action} noValidate className="grid justify-items-start gap-5">
      <FormMessage state={state} />
      {Object.entries(target).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <div className="grid w-full gap-5">
        <Select
          // React resets a select to its first option after an action.
          key={fields?.reason}
          label={t("What's wrong?")}
          name="reason"
          defaultValue={fields?.reason ?? ""}
          errors={fieldErrors?.reason}
        >
          <option value="" disabled>
            {t("Choose a reason")}
          </option>
          {REPORT_REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {t(reportReasons[reason])}
            </option>
          ))}
        </Select>
        <TextArea
          label={t("What happened?")}
          name="details"
          maxLength={1000}
          hint={t("Only admins can read this.")}
          defaultValue={fields?.details}
          errors={fieldErrors?.details}
        />
      </div>
      {isBlocked ? null : (
        <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
          <input
            type="checkbox"
            name="block"
            defaultChecked={fields?.block === "on"}
            className="size-4 accent-[var(--color-ink)]"
          />
          {t("Also block {name}", { name })}
        </label>
      )}
      <SubmitButton pendingLabel={t("Sending…")}>{t("Send report")}</SubmitButton>
    </form>
  );
}
