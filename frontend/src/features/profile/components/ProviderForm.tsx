"use client";

import { useActionState } from "react";

import { saveProviderAction } from "@/actions/profile";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { useT } from "@/lib/i18n/client";
import { initialFormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

import { CategoryPicker } from "./CategoryPicker";
import { WeekPicker } from "./WeekPicker";

export type ProviderValues = {
  headline: string;
  bio: string | null;
  yearsExperience: number | null;
  isAvailable: boolean;
  availability: string[];
  categoryIds: number[];
};

const empty: ProviderValues = {
  headline: "",
  bio: null,
  yearsExperience: null,
  isAvailable: true,
  availability: [],
  categoryIds: [],
};

/** Starts a service provider profile when `provider` is null, else edits it. */
export function ProviderForm({
  provider,
  categories,
}: {
  provider: ProviderValues | null;
  categories: { id: number; name: string }[];
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    saveProviderAction,
    initialFormState,
  );
  const saved = provider ?? empty;
  const echo = state.status === "error" ? state.fields : undefined;

  const availability = echo
    ? echo.availability.split(",").filter(Boolean)
    : saved.availability;
  const categoryIds = echo
    ? echo.categoryIds.split(",").filter(Boolean).map(Number)
    : saved.categoryIds;
  const isAvailable = echo ? echo.isAvailable === "on" : saved.isAvailable;

  return (
    <form action={formAction} noValidate className="grid gap-8">
      <FormMessage state={state} />

      <div className="grid gap-5">
        <Field
          label={t("What work do you do?")}
          name="headline"
          required
          maxLength={100}
          hint={t("For example: Carpenter, roofs and cabinets")}
          defaultValue={echo?.headline ?? saved.headline}
          errors={state.fieldErrors?.headline}
        />
        <CategoryPicker
          key={categoryIds.join(",")}
          categories={categories}
          defaultValue={categoryIds}
          error={state.fieldErrors?.categoryIds?.[0]}
        />
        <TextArea
          label={t("About your work")}
          name="bio"
          maxLength={1000}
          hint={t("Optional. What you're good at, tools you bring, areas you cover.")}
          defaultValue={echo?.bio ?? saved.bio ?? ""}
          errors={state.fieldErrors?.bio}
        />
        <Field
          label={t("Years of experience")}
          name="yearsExperience"
          type="number"
          inputMode="numeric"
          min={0}
          max={80}
          className="sm:w-40"
          hint={t("Optional.")}
          defaultValue={
            echo?.yearsExperience ?? saved.yearsExperience?.toString() ?? ""
          }
          errors={state.fieldErrors?.yearsExperience}
        />
      </div>

      <WeekPicker
        // Remount when the saved week changes so the boxes show it.
        key={availability.join(",")}
        name="availability"
        defaultValue={availability}
        error={state.fieldErrors?.availability?.[0]}
      />

      <label className="flex cursor-pointer items-start gap-4 border-y border-line py-4">
        <input
          type="checkbox"
          name="isAvailable"
          defaultChecked={isAvailable}
          className="peer sr-only"
        />
        <span
          aria-hidden="true"
          className={cn(
            "relative mt-0.5 h-5 w-9 shrink-0 rounded-full bg-line transition-colors",
            "peer-checked:bg-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
            "after:absolute after:top-0.5 after:left-0.5 after:size-4 after:rounded-full after:bg-surface after:transition-transform",
            "peer-checked:after:translate-x-4",
          )}
        />
        <span>
          <span className="block font-medium">{t("Taking new work")}</span>
          <span className="mt-0.5 block text-sm text-ink-muted">
            {t("Turn this off when you're busy. Clients won't find you in searches, but your offers stay saved.")}
          </span>
        </span>
      </label>

      <SubmitButton pendingLabel={t("Saving…")} className="w-fit">
        {provider ? t("Save service profile") : t("Start offering services")}
      </SubmitButton>
    </form>
  );
}
