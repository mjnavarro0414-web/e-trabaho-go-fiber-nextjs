"use client";

import { useActionState } from "react";

import { sendMessageAction } from "@/actions/messages";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

import { MESSAGE_LENGTH } from "../validation";

/** Writes a reply, or the first message of a conversation. */
export function MessageForm({
  to,
  otherName,
}: {
  to: { conversationId: string } | { providerId: string } | { bookingId: string };
  otherName: string;
}) {
  const t = useT();
  const [state, action] = useActionState(sendMessageAction, initialFormState);
  return (
    <form action={action} noValidate className="grid justify-items-start gap-4">
      {Object.entries(to).map(([name, value]) => (
        <input key={name} type="hidden" name={name} value={value} />
      ))}
      <div className="w-full">
        <TextArea
          label={t("Message to {name}", { name: otherName })}
          name="body"
          rows={3}
          maxLength={MESSAGE_LENGTH}
          hint={t("Only you and {name} can read this.", { name: otherName })}
          defaultValue={state.fields?.body}
          errors={state.fieldErrors?.body}
        />
      </div>
      {state.status === "error" ? <FormMessage state={state} /> : null}
      <SubmitButton pendingLabel={t("Sending…")}>{t("Send")}</SubmitButton>
    </form>
  );
}
