"use client";

import { Star } from "lucide-react";
import { useActionState, useState } from "react";

import { reviewBookingAction } from "@/actions/bookings";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { buttonStyles } from "@/styles/button-styles";

/** Rates the other person in a finished booking. Closed until asked for. */
export function ReviewForm({ bookingId, name }: { bookingId: string; name: string }) {
  const t = useT();
  const [state, action] = useActionState(reviewBookingAction, initialFormState);
  const [isOpen, setIsOpen] = useState(false);
  const [rating, setRating] = useState(0);
  const { fields, fieldErrors } = state;
  const ratingError = fieldErrors?.rating?.[0];
  const errorId = `rating-error-${bookingId}`;

  if (!isOpen)
    return (
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t("Leave a review for {name}", { name })}
        className={buttonStyles({ size: "sm" })}
      >
        {t("Leave a review")}
      </button>
    );

  return (
    <form action={action} noValidate className="grid w-full max-w-md gap-4">
      <FormMessage state={state} />
      <input type="hidden" name="bookingId" value={bookingId} />
      <fieldset
        // React resets radios to their first value after an action.
        key={fields?.rating}
        aria-describedby={ratingError ? errorId : undefined}
      >
        <legend className="mb-2 font-mono text-xs break-words">
          {t("How was {name}?", { name })}
        </legend>
        <div className="flex">
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer">
              <input
                type="radio"
                name="rating"
                value={value}
                defaultChecked={fields?.rating === String(value)}
                onChange={() => setRating(value)}
                className="peer sr-only"
              />
              <span className="sr-only">{t("{rating} out of 5", { rating: value })}</span>
              <span className="grid size-10 place-items-center peer-focus-visible:outline-2 peer-focus-visible:outline-ink">
                <Star
                  aria-hidden="true"
                  strokeWidth={1.25}
                  className="size-7"
                  fill={value <= rating ? "var(--art-sun)" : "none"}
                />
              </span>
            </label>
          ))}
        </div>
        {ratingError ? (
          <p id={errorId} className="mt-1 text-xs text-danger">
            {t(ratingError)}
          </p>
        ) : null}
      </fieldset>
      <TextArea
        id={`comment-${bookingId}`}
        label={t("Comment")}
        name="comment"
        rows={3}
        maxLength={500}
        hint={t("Optional. You can't change your review later.")}
        defaultValue={fields?.comment}
        errors={fieldErrors?.comment}
      />
      <div className="flex flex-wrap gap-3">
        <SubmitButton size="sm" pendingLabel={t("Sending…")}>
          {t("Send review")}
        </SubmitButton>
        <button
          type="button"
          onClick={() => setIsOpen(false)}
          className={buttonStyles({ variant: "secondary", size: "sm" })}
        >
          {t("Not now")}
        </button>
      </div>
    </form>
  );
}
