"use client";

import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** A drop-down that matches <Field>. */
export function Select({
  label,
  name,
  errors,
  children,
  ...props
}: React.ComponentProps<"select"> & {
  label: string;
  name: string;
  errors?: string[];
}) {
  const t = useT();
  const error = errors?.[0];
  return (
    <div className="grid content-start gap-2">
      <label htmlFor={name} className="font-mono text-xs">
        {label}
      </label>
      <select
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-description` : undefined}
        className={cn(
          "h-11 w-full border border-line bg-surface px-3 text-sm text-ink transition-colors outline-none",
          "focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20",
          "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
        )}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={`${name}-description`} className="text-xs leading-snug text-danger">
          {t(error)}
        </p>
      ) : null}
    </div>
  );
}
