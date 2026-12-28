"use client";

import { useActionState } from "react";

import { offerHelpAction } from "@/actions/posts";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

/** A service provider's answer to a posted need. */
export function OfferHelpForm({ postId }: { postId: string }) {
  const t = useT();
  const [state, action] = useActionState(offerHelpAction, initialFormState);
  return (
    <form action={action} noValidate className="grid gap-4">
      <FormMessage state={state} />
      <input type="hidden" name="postId" value={postId} />
      <TextArea
        label={t("Offer to help")}
        name="body"
        rows={4}
        maxLength={500}
        hint={t("Say how you can help and when you're free. Only they can read it.")}
        defaultValue={state.fields?.body}
        errors={state.fieldErrors?.body}
      />
      <SubmitButton pendingLabel={t("Sending…")} className="w-full">
        {t("Send offer")}
      </SubmitButton>
    </form>
  );
}
