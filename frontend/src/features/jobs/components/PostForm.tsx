"use client";

import { useActionState, useState } from "react";

import { createPostAction } from "@/actions/posts";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { WeekPicker } from "@/features/profile/components/WeekPicker";
import { priceUnits } from "@/features/services/format";
import { BOOKING_PRICE_UNITS, type ServiceIntent } from "@/features/services/types";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

const intents = [
  ["need", say("I need help"), say("Service providers offer, you pick one.")],
  ["offer", say("I offer a service"), say("Clients book you from the post.")],
] as const;

/** Posts a service needed, or one offered by a service provider. */
export function PostForm({
  categories,
  barangay,
  canOffer,
  firstDay,
  lastDay,
}: {
  categories: { id: number; name: string }[];
  /** The person's own barangay, filled in to start. */
  barangay: string;
  /** Only service providers in good standing can post offers. */
  canOffer: boolean;
  firstDay: string;
  lastDay: string;
}) {
  const t = useT();
  const [state, action] = useActionState(createPostAction, initialFormState);
  const [intent, setIntent] = useState<ServiceIntent>("need");
  const { fields, fieldErrors } = state;
  const offer = intent === "offer";
  const week = fields?.availability?.split(",").filter(Boolean) ?? [];

  return (
    <form action={action} noValidate className="grid gap-6">
      <FormMessage state={state} />
      <input type="hidden" name="intent" value={intent} />

      {canOffer ? (
        <div role="group" aria-label={t("What are you posting?")} className="grid gap-4 sm:grid-cols-2">
          {intents.map(([value, title, text]) => (
            <button
              key={value}
              type="button"
              aria-pressed={intent === value}
              onClick={() => setIntent(value)}
              className="border border-line p-5 text-left transition-colors hover:border-ink/35 aria-pressed:border-ink aria-pressed:bg-accent-soft"
            >
              <span className="block font-serif text-2xl font-light">{t(title)}</span>
              <span className="mt-1 block text-sm text-ink-muted">{t(text)}</span>
            </button>
          ))}
        </div>
      ) : null}

      <Field
        label={t("Title")}
        name="title"
        maxLength={80}
        hint={offer ? t("For example: Roof and gutter repair") : t("For example: Carpenter to fix a roof")}
        defaultValue={fields?.title}
        errors={fieldErrors?.title}
      />
      <Select
        // React resets selects to their first value after an action.
        key={`category-${fields?.categoryId}`}
        label={t("Kind of work")}
        name="categoryId"
        defaultValue={fields?.categoryId ?? ""}
        errors={fieldErrors?.categoryId}
      >
        <option value="" disabled>
          {t("Choose one")}
        </option>
        {categories.map(({ id, name }) => (
          <option key={id} value={id}>
            {t(name)}
          </option>
        ))}
      </Select>
      <TextArea
        label={offer ? t("What do you offer?") : t("What do you need done?")}
        name="summary"
        rows={4}
        maxLength={500}
        defaultValue={fields?.summary}
        errors={fieldErrors?.summary}
      />
      <TextArea
        label={t("Details")}
        name="details"
        rows={4}
        hint={
          offer
            ? t("Optional. One per line, like the jobs you take and the tools you bring.")
            : t("Optional. One per line, like the size of the job and what to bring.")
        }
        defaultValue={fields?.details}
        errors={fieldErrors?.details}
      />

      <div className="grid items-start gap-6 sm:grid-cols-2">
        <Field
          label={t("Price in pesos")}
          name="priceAmount"
          inputMode="decimal"
          hint={t("Optional. Leave it empty to agree on it later.")}
          defaultValue={fields?.priceAmount}
          errors={fieldErrors?.priceAmount}
        />
        <Select
          key={`unit-${fields?.priceUnit}`}
          label={t("Price is")}
          name="priceUnit"
          defaultValue={fields?.priceUnit || "job"}
          errors={fieldErrors?.priceUnit}
        >
          {BOOKING_PRICE_UNITS.map((unit) => (
            <option key={unit} value={unit}>
              {t(priceUnits[unit])}
            </option>
          ))}
        </Select>
        <div className="sm:col-span-2">
          <Field
            label={t("About the price")}
            name="priceNote"
            maxLength={200}
            hint={t("Optional. For example: Materials are paid for separately.")}
            defaultValue={fields?.priceNote}
            errors={fieldErrors?.priceNote}
          />
        </div>
        <Field
          label={t("Barangay")}
          name="barangay"
          maxLength={100}
          hint={t("Don't put your exact address in a post.")}
          defaultValue={fields?.barangay ?? barangay}
          errors={fieldErrors?.barangay}
        />
        <Field
          label={t("Last day")}
          name="deadline"
          type="date"
          min={firstDay}
          max={lastDay}
          hint={t("Optional. The post leaves the board after it.")}
          defaultValue={fields?.deadline}
          errors={fieldErrors?.deadline}
        />
      </div>

      {offer ? null : (
        <WeekPicker
          key={week.join(",")}
          name="availability"
          legend={t("When can someone come?")}
          hint={t("Optional. Pick any that work for you.")}
          defaultValue={week}
          error={fieldErrors?.availability?.[0]}
        />
      )}

      <div className="border-t border-line pt-6">
        <p className="mb-5 text-sm leading-relaxed text-ink-muted">
          {t("Anyone can read the post, with your name and barangay. Your contact number is never shown on it.")}
        </p>
        <SubmitButton pendingLabel={t("Posting…")} className="w-full sm:w-fit">
          {t("Post it")}
        </SubmitButton>
      </div>
    </form>
  );
}
