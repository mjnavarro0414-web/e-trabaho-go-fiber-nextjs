"use client";

import { useActionState } from "react";

import { setTakingWorkAction } from "@/actions/profile";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

/** Opens or closes the provider for new work, from the dashboard. */
export function TakingWorkSwitch({ isAvailable }: { isAvailable: boolean }) {
  const t = useT();
  const [state, action] = useActionState(setTakingWorkAction, initialFormState);
  return (
    <form action={action} className="grid justify-items-start gap-3">
      <input type="hidden" name="isAvailable" value={isAvailable ? "" : "on"} />
      <SubmitButton
        variant={isAvailable ? "secondary" : "primary"}
        pendingLabel={t("Saving…")}
      >
        {isAvailable ? t("Stop taking work") : t("Start taking work")}
      </SubmitButton>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}
