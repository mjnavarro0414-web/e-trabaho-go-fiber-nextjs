"use client";

import { useActionState, useState } from "react";

import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState, type FormState } from "@/lib/form-state";
import { buttonStyles } from "@/styles/button-styles";

/** A button for something that can't be undone lightly: it asks once more. */
export function ConfirmAction({
  action,
  values,
  about,
  variant = "secondary",
  label,
  question,
  confirm,
  dismiss,
}: {
  action: (state: FormState, formData: FormData) => Promise<FormState>;
  /** Sent with the form as hidden fields. */
  values: Record<string, string>;
  /** Names what this acts on, for screen readers. */
  about: string;
  variant?: "primary" | "secondary";
  label: string;
  question: string;
  confirm: string;
  dismiss: string;
}) {
  const t = useT();
  const [state, formAction] = useActionState(action, initialFormState);
  const [asking, setAsking] = useState(false);

  if (!asking)
    return (
      <button
        type="button"
        onClick={() => setAsking(true)}
        aria-label={`${label}: ${about}`}
        className={buttonStyles({ variant, size: "sm" })}
      >
        {label}
      </button>
    );

  return (
    <form action={formAction} className="grid gap-3">
      {Object.entries(values).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <p role="status" className="text-sm">
        {question}
      </p>
      <div className="flex flex-wrap gap-3">
        <SubmitButton size="sm" pendingLabel={t("Saving…")} autoFocus>
          {confirm}
        </SubmitButton>
        <button
          type="button"
          onClick={() => setAsking(false)}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          {dismiss}
        </button>
      </div>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}
