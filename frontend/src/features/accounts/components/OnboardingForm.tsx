"use client";

import { Building2, Check, Hammer, Landmark, Search } from "lucide-react";
import { useActionState, useRef, useState } from "react";

import { setUpAccountAction } from "@/actions/accounts";
import { CornerTicks } from "@/components/site/CornerTicks";
import { Eyebrow } from "@/components/site/Eyebrow";
import { Field } from "@/components/ui/Field";
import { FormMessage } from "@/components/ui/Notice";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { TextArea } from "@/components/ui/TextArea";
import { CategoryPicker } from "@/features/profile/components/CategoryPicker";
import { WeekPicker } from "@/features/profile/components/WeekPicker";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { initialFormState, type FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

import { organizationTypes, type OrganizationType } from "../types";
import {
  DetailsScene,
  RolesScene,
  WorkScene,
  type OnboardingAnswers,
  type OnboardingRoles,
} from "./OnboardingScene";

type Step = "roles" | "details" | "work";

const stepTitles: Record<Step, string> = {
  roles: say("Roles"),
  details: say("Your details"),
  work: say("Your work"),
};

/** Which step holds each field, to jump back to the first one with an error. */
const fieldSteps: Record<string, Step> = {
  type: "roles",
  displayName: "details",
  organizationName: "details",
  barangay: "details",
  phone: "details",
  headline: "work",
  bio: "work",
  yearsExperience: "work",
  availability: "work",
  categoryIds: "work",
};

/** Reads the form for the drawing beside it. The fields stay uncontrolled. */
function readAnswers(form: HTMLFormElement): OnboardingAnswers {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    name: text("displayName"),
    organizationName: text("organizationName"),
    barangay: text("barangay"),
    phone: text("phone"),
    headline: text("headline"),
    years: Number(text("yearsExperience")) || 0,
    slots: data.getAll("availability").map(String),
  };
}

/**
 * Sign-up's second half: what the account is for, then the profile. One form
 * across the steps, so every field is sent together when it's finished; the
 * steps that aren't showing are hidden, not removed.
 */
export function OnboardingForm({
  defaultName,
  categories,
}: {
  defaultName?: string;
  categories: { id: number; name: string }[];
}) {
  const t = useT();
  const [state, formAction] = useActionState(
    setUpAccountAction,
    initialFormState,
  );
  const [hires, setHires] = useState(false);
  const [offers, setOffers] = useState(false);
  const [organization, setOrganization] = useState<OrganizationType | null>(
    null,
  );
  const [step, setStep] = useState<Step>("roles");
  const [rolesError, setRolesError] = useState(false);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    name: defaultName ?? "",
    organizationName: "",
    barangay: "",
    phone: "",
    headline: "",
    years: 0,
    slots: [],
  });
  const formRef = useRef<HTMLFormElement>(null);

  const steps: Step[] = offers
    ? ["roles", "details", "work"]
    : ["roles", "details"];
  const index = steps.indexOf(step);
  const isLast = index === steps.length - 1;

  // After a failed save, open the first step that has a problem.
  const [handled, setHandled] = useState<FormState>(state);
  if (state !== handled) {
    setHandled(state);
    const first = Object.keys(state.fieldErrors ?? {})
      .map((name) => fieldSteps[name])
      .find(Boolean);
    if (first && steps.includes(first)) setStep(first);
  }

  const hasRole = hires || offers || organization !== null;
  const fields = state.fields;

  function goTo(next: Step) {
    setStep(next);
    // Changing roles adds and removes fields, so read them again.
    if (formRef.current) setAnswers(readAnswers(formRef.current));
    formRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function next() {
    if (step === "roles") {
      if (!hasRole) return setRolesError(true);
    } else {
      // Check this step's fields before moving on; the server checks again.
      const section = formRef.current?.querySelector<HTMLElement>(
        `[data-step="${step}"]`,
      );
      const invalid = Array.from(
        section?.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
          "input, textarea",
        ) ?? [],
      ).find((input) => !input.checkValidity());
      if (invalid) return invalid.reportValidity();
    }
    goTo(steps[index + 1]);
  }

  function pickPersonal(role: "hires" | "offers") {
    setOrganization(null);
    setRolesError(false);
    if (role === "hires") setHires((value) => !value);
    else setOffers((value) => !value);
  }

  function pickOrganization(type: OrganizationType) {
    setHires(false);
    setOffers(false);
    setRolesError(false);
    setOrganization((value) => (value === type ? null : type));
  }

  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <main className="mx-auto w-full max-w-xl lg:pt-4">
        <Progress steps={steps} current={index} />

        <form
          ref={formRef}
          action={formAction}
          noValidate
          className="mt-10 scroll-mt-6"
          onChange={(event) => setAnswers(readAnswers(event.currentTarget))}
          onSubmit={(event) => {
            // Enter in a field means "next" until the last step.
            if (!isLast) {
              event.preventDefault();
              next();
            }
          }}
        >
          <input type="hidden" name="type" value={organization ?? "personal"} />
          <input type="hidden" name="offersServices" value={offers ? "on" : ""} />

          <div className="mb-8 empty:hidden">
            <FormMessage state={state} />
          </div>

          <section data-step="roles" hidden={step !== "roles"}>
            <StepHeading
              title={t("How will you use E-Trabaho?")}
              description={t("Pick all that fit. You can change this later from your profile.")}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <RoleCard
                icon={<Search size={20} aria-hidden="true" />}
                title={t("Hire people")}
                description={t("Find a carpenter, tutor or cleaner nearby and book them.")}
                pressed={hires}
                onClick={() => pickPersonal("hires")}
              />
              <RoleCard
                icon={<Hammer size={20} aria-hidden="true" />}
                title={t("Offer my services")}
                description={t("Get booked for the work you do. You can still hire others.")}
                pressed={offers}
                onClick={() => pickPersonal("offers")}
              />
            </div>

            <p className="mt-10 font-mono text-xs">
              {t("Posting for a business or government office?")}
            </p>
            <div className="mt-2 border-t border-line">
              {(
                [
                  ["company", <Building2 key="c" size={18} aria-hidden="true" />],
                  ["lgu", <Landmark key="l" size={18} aria-hidden="true" />],
                ] as const
              ).map(([type, icon]) => (
                <button
                  key={type}
                  type="button"
                  aria-pressed={organization === type}
                  onClick={() => pickOrganization(type)}
                  className="group flex w-full items-center gap-4 border-b border-line py-4 text-left"
                >
                  <span className="text-ink-muted group-aria-pressed:text-ink">
                    {icon}
                  </span>
                  <span className="flex-1">
                    <span className="block font-medium">
                      {t(organizationTypes[type].label)}
                    </span>
                    <span className="mt-0.5 block text-sm text-ink-muted">
                      {type === "company"
                        ? t("Post job openings for a business.")
                        : t("Post government openings.")}{" "}
                      {t("An admin approves it first.")}
                    </span>
                  </span>
                  <Tick on={organization === type} round />
                </button>
              ))}
            </div>

            {rolesError || state.fieldErrors?.type ? (
              <p role="alert" className="mt-4 text-xs text-danger">
                {t("Choose at least one to continue.")}
              </p>
            ) : null}
          </section>

          <section data-step="details" hidden={step !== "details"}>
            <StepHeading
              title={organization ? t("About you and the office") : t("Complete your profile")}
              description={
                organization
                  ? t("You'll be its first member. Add staff after it's approved.")
                  : t("This is how people will know you on the site.")
              }
            />
            <div className="grid gap-5">
              <Field
                label={t("Your name")}
                name="displayName"
                autoComplete="name"
                required
                maxLength={100}
                defaultValue={fields?.displayName ?? defaultName ?? ""}
                errors={state.fieldErrors?.displayName}
              />
              {organization ? (
                <Field
                  label={t(organizationTypes[organization].nameLabel)}
                  name="organizationName"
                  autoComplete="organization"
                  required
                  maxLength={100}
                  defaultValue={fields?.organizationName}
                  errors={state.fieldErrors?.organizationName}
                />
              ) : null}
              <Field
                label={t("Barangay")}
                name="barangay"
                required
                maxLength={100}
                hint={t("Where you live, or where the office is.")}
                defaultValue={fields?.barangay}
                errors={state.fieldErrors?.barangay}
              />
              <Field
                label={t("Contact number")}
                name="phone"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                placeholder="0917 123 4567"
                hint={t("Shared only after a booking is accepted.")}
                defaultValue={fields?.phone}
                errors={state.fieldErrors?.phone}
              />
            </div>
          </section>

          {offers ? (
            <section data-step="work" hidden={step !== "work"}>
              <StepHeading
                title={t("Tell clients about your work")}
                description={t("Shown on every offer you post. Only your work and its kinds are needed now.")}
              />
              <div className="grid gap-8">
                <div className="grid gap-5">
                  <Field
                    label={t("What work do you do?")}
                    name="headline"
                    required
                    maxLength={100}
                    hint={t("For example: Carpenter, roofs and cabinets")}
                    defaultValue={fields?.headline}
                    errors={state.fieldErrors?.headline}
                  />
                  <CategoryPicker
                    // React unticks boxes after an action.
                    key={fields?.categoryIds}
                    categories={categories}
                    defaultValue={
                      fields?.categoryIds?.split(",").filter(Boolean).map(Number) ?? []
                    }
                    error={state.fieldErrors?.categoryIds?.[0]}
                  />
                  <TextArea
                    label={t("About your work")}
                    name="bio"
                    rows={4}
                    maxLength={1000}
                    hint={t("Optional. What you're good at, tools you bring, areas you cover.")}
                    defaultValue={fields?.bio}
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
                    defaultValue={fields?.yearsExperience}
                    errors={state.fieldErrors?.yearsExperience}
                  />
                </div>
                <WeekPicker
                  name="availability"
                  defaultValue={fields?.availability?.split(",").filter(Boolean) ?? []}
                  error={state.fieldErrors?.availability?.[0]}
                />
              </div>
            </section>
          ) : null}

          <div className="mt-10 flex items-center justify-between gap-4 border-t border-line pt-6">
            {index > 0 ? (
              <button
                type="button"
                onClick={() => goTo(steps[index - 1])}
                className={buttonStyles({ variant: "ghost", className: "px-0" })}
              >
                {t("Back")}
              </button>
            ) : (
              <span />
            )}
            {isLast ? (
              <SubmitButton pendingLabel={t("Saving…")}>
                {organization ? t("Send for approval") : t("Finish setup")}
              </SubmitButton>
            ) : (
              <button type="button" onClick={next} className={buttonStyles()}>
                {t("Continue")}
              </button>
            )}
          </div>
        </form>
      </main>

      <Aside
        step={step}
        roles={{ hires, offers, organization }}
        answers={answers}
      />
    </div>
  );
}

function Progress({ steps, current }: { steps: Step[]; current: number }) {
  const t = useT();
  return (
    <div>
      <p className="label text-ink-muted">
        {t("Step {step} of {total}", { step: current + 1, total: steps.length })}
      </p>
      <ol className="mt-4 grid gap-3" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((step, i) => (
          <li key={step} aria-current={i === current ? "step" : undefined}>
            <span
              aria-hidden="true"
              className={cn(
                "block h-0.5 transition-colors",
                i <= current ? "bg-ink" : "bg-line",
              )}
            />
            <span
              className={cn(
                "mt-2 flex items-center gap-1.5 font-mono text-xs uppercase",
                i === current ? "text-ink" : "text-ink-subtle",
              )}
            >
              {i < current ? <Check size={12} aria-hidden="true" /> : null}
              {t(stepTitles[step])}
              {i < current ? <span className="sr-only">{t("(done)")}</span> : null}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

function StepHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="mb-8">
      <h1 className="display text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-3 text-sm leading-relaxed text-pretty text-ink-muted">
        {description}
      </p>
    </div>
  );
}

function RoleCard({
  icon,
  title,
  description,
  pressed,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  pressed: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "relative flex min-h-44 flex-col border p-5 text-left transition-colors",
        pressed
          ? "border-ink bg-accent-soft"
          : "border-line bg-surface hover:border-ink/35",
      )}
    >
      <span className="flex items-start justify-between gap-4">
        <span
          className={cn(
            "grid size-10 place-items-center border",
            pressed ? "border-ink bg-surface" : "border-line",
          )}
        >
          {icon}
        </span>
        <Tick on={pressed} />
      </span>
      <span className="mt-auto pt-6">
        <span className="block font-serif text-2xl font-light">{title}</span>
        <span className="mt-1 block text-sm leading-relaxed text-ink-muted">
          {description}
        </span>
      </span>
    </button>
  );
}

/** The box or dot showing whether an option is picked. */
function Tick({ on, round }: { on: boolean; round?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-5 shrink-0 place-items-center border transition-colors",
        round && "rounded-full",
        on ? "border-ink bg-ink text-btn-ink" : "border-ink/30",
      )}
    >
      {on ? <Check size={12} strokeWidth={3} /> : null}
    </span>
  );
}

const asides: Record<Step, { eyebrow: string; text: string }> = {
  roles: {
    eyebrow: say("One account, both sides"),
    text: say("Plenty of people here do both: hire a plumber one week, take a carpentry job the next. Every account can hire; offering services adds a profile clients can book."),
  },
  details: {
    eyebrow: say("Who sees this"),
    text: say("Your name and barangay show on your posts and messages. Your number stays hidden until you accept a booking, or one you made is accepted."),
  },
  work: {
    eyebrow: say("Your week, as a building"),
    text: say("Each window is a time you're free: open one and clients come by. The tree grows with your years of experience. Payment is between you and the client, outside the site."),
  },
};

function Aside({
  step,
  roles,
  answers,
}: {
  step: Step;
  roles: OnboardingRoles;
  answers: OnboardingAnswers;
}) {
  const t = useT();
  const { eyebrow, text } =
    step === "details" && roles.organization
      ? {
          eyebrow: say("Before it can post"),
          text: say("An admin checks every company and LGU office. You'll see its status on your dashboard, with a note if anything needs fixing."),
        }
      : asides[step];

  return (
    // Stays on screen beside a long form, so the drawing is seen reacting.
    <aside
      aria-labelledby="onboarding-aside-title"
      className="sticky top-6 flex h-[calc(100dvh-8rem)] max-h-[46rem] min-h-[32rem] flex-col self-start border border-line max-lg:hidden"
    >
      <CornerTicks />
      <div className="relative min-h-0 flex-1 overflow-clip">
        {step === "roles" ? <RolesScene {...roles} /> : null}
        {step === "details" ? (
          <DetailsScene answers={answers} roles={roles} />
        ) : null}
        {step === "work" ? <WorkScene answers={answers} /> : null}
      </div>
      <div className="border-t border-line p-8">
        <Eyebrow as="h2" id="onboarding-aside-title">
          {t(eyebrow)}
        </Eyebrow>
        <p className="mt-4 max-w-md text-sm leading-relaxed text-ink-muted">
          {t(text)}
        </p>
      </div>
    </aside>
  );
}
