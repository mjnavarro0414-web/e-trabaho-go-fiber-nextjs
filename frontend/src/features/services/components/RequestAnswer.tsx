"use client";

import { useActionState, useState } from "react";

import { answerRequestAction } from "@/actions/bookings";
import { FormMessage } from "@/components/ui/Notice";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { buttonStyles } from "@/styles/button-styles";

/** Accept or decline one request. Declining asks once more. */
export function RequestAnswer({
  bookingId,
  about,
  canAccept,
}: {
  bookingId: string;
  /** Names the request for screen readers, like "Carpentry, Ana Cruz". */
  about: string;
  canAccept: boolean;
}) {
  const t = useT();
  const [state, action, pending] = useActionState(
    answerRequestAction,
    initialFormState,
  );
  const [declining, setDeclining] = useState(false);

  return (
    <form action={action} className="mt-4 grid gap-3">
      <input type="hidden" name="bookingId" value={bookingId} />
      {declining ? (
        <p role="status" className="text-sm">
          {t("Decline this request? You can't undo this.")}
        </p>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {declining ? (
          <>
            <button
              key="confirm"
              type="submit"
              name="answer"
              value="declined"
              autoFocus
              disabled={pending}
              aria-label={t("Yes, decline: {about}", { about })}
              className={buttonStyles()}
            >
              {pending ? t("Saving…") : t("Yes, decline")}
            </button>
            <button
              key="keep"
              type="button"
              disabled={pending}
              onClick={() => setDeclining(false)}
              className={buttonStyles({ variant: "secondary" })}
            >
              {t("Keep it")}
            </button>
          </>
        ) : (
          <>
            {canAccept ? (
              <button
                key="accept"
                type="submit"
                name="answer"
                value="accepted"
                disabled={pending}
                aria-label={t("Accept: {about}", { about })}
                className={buttonStyles()}
              >
                {pending ? t("Saving…") : t("Accept")}
              </button>
            ) : null}
            <button
              key="decline"
              type="button"
              disabled={pending}
              onClick={() => setDeclining(true)}
              aria-label={t("Decline: {about}", { about })}
              className={buttonStyles({ variant: "secondary" })}
            >
              {t("Decline")}
            </button>
          </>
        )}
      </div>
      {state.status === "error" ? <FormMessage state={state} /> : null}
    </form>
  );
}
