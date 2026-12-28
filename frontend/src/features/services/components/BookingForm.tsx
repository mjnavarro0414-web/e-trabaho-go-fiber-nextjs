"use client";

import { useActionState, useState } from "react";

import { requestBookingAction } from "@/actions/bookings";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { Select } from "@/components/ui/Select";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import type { T } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";

import { dayLabels, slotOf } from "../days";
import { priceUnits, timeSlots } from "../format";
import {
  BOOKING_PRICE_UNITS,
  DAYS,
  TIME_SLOTS,
  type AvailabilitySlot,
} from "../types";

/** Says so when the chosen time is outside the provider's usual free times. */
function outsideFreeTimes(iso: string, slot: string, availability: string[], t: T) {
  const date = new Date(iso);
  if (!availability.length || !slot || Number.isNaN(date.getTime())) return null;
  const weekday = DAYS[(date.getUTCDay() + 6) % 7];
  const needed: AvailabilitySlot[] =
    slot === "all_day"
      ? [slotOf(weekday, "am"), slotOf(weekday, "pm")]
      : [slotOf(weekday, slot === "morning" ? "am" : "pm")];
  if (needed.every((item) => availability.includes(item))) return null;
  const day = t(dayLabels[weekday].long);
  if (slot === "all_day")
    return t("Not usually free all day on {day}s. You can still ask.", { day });
  return slot === "morning"
    ? t("Not usually free on {day} mornings. You can still ask.", { day })
    : t("Not usually free on {day} afternoons. You can still ask.", { day });
}

export function BookingForm({
  provider,
  categories,
  theirKinds,
  barangay,
  firstDay,
  lastDay,
  start,
}: {
  provider: { userId: string; availability: string[] };
  categories: { id: number; name: string }[];
  /** Kinds of work this provider picked, listed first. */
  theirKinds: number[];
  /** The client's own barangay, filled in to start. */
  barangay: string;
  firstDay: string;
  lastDay: string;
  /** Filled in when they come from a post on the job board. */
  start?: { postId: string; categoryId: number; description: string };
}) {
  const t = useT();
  const [state, action] = useActionState(requestBookingAction, initialFormState);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const { fields, fieldErrors } = state;
  const theirs = categories.filter(({ id }) => theirKinds.includes(id));
  const rest = categories.filter(({ id }) => !theirKinds.includes(id));
  const options = (list: typeof categories) =>
    list.map(({ id, name }) => (
      <option key={id} value={id}>
        {t(name)}
      </option>
    ));
  const note = outsideFreeTimes(day, slot, provider.availability, t);
  const slotError = fieldErrors?.timeSlot?.[0];

  return (
    <form
      action={action}
      noValidate
      className="grid gap-6"
      onChange={(event) => {
        const data = new FormData(event.currentTarget);
        setDay(String(data.get("scheduledOn") ?? ""));
        setSlot(String(data.get("timeSlot") ?? ""));
      }}
    >
      <FormMessage state={state} />
      <input type="hidden" name="providerId" value={provider.userId} />
      {start ? <input type="hidden" name="postId" value={start.postId} /> : null}

      <Select
        // React resets selects to their first value after an action.
        key={`category-${fields?.categoryId}`}
        label={t("Kind of work")}
        name="categoryId"
        defaultValue={fields?.categoryId ?? start?.categoryId ?? ""}
        errors={fieldErrors?.categoryId}
      >
        <option value="" disabled>
          {t("Choose one")}
        </option>
        {theirs.length > 0 ? (
          <>
            <optgroup label={t("What they do")}>{options(theirs)}</optgroup>
            <optgroup label={t("Other work")}>{options(rest)}</optgroup>
          </>
        ) : (
          options(rest)
        )}
      </Select>
      <TextArea
        label={t("What do you need done?")}
        name="description"
        maxLength={500}
        rows={4}
        hint={t("For example: Fix a leaking roof over the kitchen, about 2 square meters.")}
        defaultValue={fields?.description ?? start?.description}
        errors={fieldErrors?.description}
      />

      <div className="grid items-start gap-6 sm:grid-cols-[12rem_1fr]">
        <Field
          label={t("Date")}
          name="scheduledOn"
          type="date"
          min={firstDay}
          max={lastDay}
          defaultValue={fields?.scheduledOn}
          errors={fieldErrors?.scheduledOn}
        />
        <fieldset
          key={`slot-${fields?.timeSlot}`}
          aria-describedby={slotError ? "timeSlot-error" : undefined}
          className="min-w-0"
        >
          <legend className="mb-2 font-mono text-xs">{t("Time")}</legend>
          <div className="grid grid-cols-3 border-l border-line">
            {TIME_SLOTS.map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name="timeSlot"
                  value={value}
                  defaultChecked={fields?.timeSlot === value}
                  className="peer sr-only"
                />
                <span className="grid h-11 place-items-center border-y border-r border-line px-1 text-center text-sm transition-colors peer-checked:bg-ink peer-checked:text-btn-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                  {t(timeSlots[value])}
                </span>
              </label>
            ))}
          </div>
          {slotError ? (
            <p id="timeSlot-error" className="mt-2 text-xs text-danger">
              {t(slotError)}
            </p>
          ) : null}
        </fieldset>
        <p
          role="status"
          className="bg-[var(--art-wall)] px-3.5 py-3 text-sm empty:hidden sm:col-span-2"
        >
          {note}
        </p>
      </div>

      <div className="grid items-start gap-6 sm:grid-cols-2">
        <Field
          label={t("Barangay")}
          name="barangay"
          maxLength={100}
          defaultValue={fields?.barangay ?? barangay}
          errors={fieldErrors?.barangay}
        />
        <Field
          label={t("Exact address")}
          name="address"
          maxLength={200}
          autoComplete="street-address"
          hint={t("Optional. Shown only after they accept.")}
          defaultValue={fields?.address}
          errors={fieldErrors?.address}
        />
        <Field
          label={t("Your offer in pesos")}
          name="priceAmount"
          inputMode="decimal"
          hint={t("Optional. You pay them directly, outside the site.")}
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
      </div>

      <SubmitButton pendingLabel={t("Sending…")} className="w-full sm:w-fit">
        {t("Send request")}
      </SubmitButton>
    </form>
  );
}
