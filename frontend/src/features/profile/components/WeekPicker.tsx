import { DAYS } from "@/features/services/types";
import { dayLabels, halves, slotOf } from "@/features/services/days";
import { useT } from "@/lib/i18n/client";
import { say } from "@/lib/i18n/translate";
import { cn } from "@/lib/utils";

/**
 * Fourteen checkboxes, one per morning and afternoon. Uncontrolled, so the
 * form's own reset and the browser's validation work as usual.
 */
export function WeekPicker({
  name,
  defaultValue,
  error,
  legend = say("When are you usually free?"),
  hint = say("Shown on all your offers. Clients can still ask about other times."),
}: {
  name: string;
  defaultValue: string[];
  error?: string;
  legend?: string;
  hint?: string;
}) {
  const t = useT();
  const chosen = new Set(defaultValue);
  return (
    <fieldset aria-describedby={error ? `${name}-error` : `${name}-hint`}>
      <legend className="font-mono text-xs">{t(legend)}</legend>
      <div className="mt-2 grid grid-cols-[auto_repeat(7,minmax(0,1fr))] border-t border-l border-line text-center">
        <span className="border-r border-b border-line" />
        {DAYS.map((day) => (
          <span
            key={day}
            className="label border-r border-b border-line py-2 tracking-[0.06em] text-ink-muted"
          >
            <abbr title={t(dayLabels[day].long)} className="no-underline">
              {t(dayLabels[day].short)}
            </abbr>
          </span>
        ))}
        {halves.map((half) => (
          <div key={half.key} className="contents">
            <span className="flex items-center border-r border-b border-line px-2 text-left text-xs text-ink-muted sm:px-3">
              {t(half.label)}
            </span>
            {DAYS.map((day) => {
              const slot = slotOf(day, half.key);
              return (
                <label
                  key={slot}
                  className={cn(
                    "group relative flex h-12 cursor-pointer items-center justify-center border-r border-b border-line transition-colors",
                    "has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ink",
                    half.key === "am"
                      ? "has-checked:bg-[var(--art-sun)]"
                      : "has-checked:bg-[var(--art-blue)]",
                    "hover:bg-accent-soft",
                  )}
                >
                  <input
                    type="checkbox"
                    name={name}
                    value={slot}
                    defaultChecked={chosen.has(slot)}
                    className="peer sr-only"
                  />
                  <span className="sr-only">
                    {t(dayLabels[day].long)} {t(half.label).toLowerCase()}
                  </span>
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full border border-ink/30 peer-checked:border-ink peer-checked:bg-ink"
                  />
                </label>
              );
            })}
          </div>
        ))}
      </div>
      {error ? (
        <p id={`${name}-error`} className="mt-2 text-xs text-danger">
          {t(error)}
        </p>
      ) : (
        <p id={`${name}-hint`} className="mt-2 text-xs text-ink-subtle">
          {t(hint)}
        </p>
      )}
    </fieldset>
  );
}
