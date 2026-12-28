"use client";

import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** A multi-line field that matches <Field>. */
export function TextArea({
  label,
  name,
  id = name,
  hint,
  errors,
  ...props
}: React.ComponentProps<"textarea"> & {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
}) {
  const t = useT();
  const error = errors?.[0];
  const description = error ? t(error) : hint;
  return (
    <div className="grid gap-2">
      <label htmlFor={id} className="font-mono text-xs">
        {label}
      </label>
      <textarea
        id={id}
        name={name}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={description ? `${id}-description` : undefined}
        className={cn(
          "w-full resize-y border border-line bg-surface px-3.5 py-3 text-sm leading-relaxed text-ink transition-colors outline-none",
          "placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20",
          "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
        )}
        {...props}
      />
      {description ? (
        <p
          id={`${id}-description`}
          className={cn(
            "text-xs leading-snug",
            error ? "text-danger" : "text-ink-subtle",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}
