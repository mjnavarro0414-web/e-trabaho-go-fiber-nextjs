"use client";

import { useState } from "react";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { Eye, EyeOff } from "lucide-react";

type FieldProps = React.ComponentProps<"input"> & {
  label: string;
  name: string;
  errors?: string[];
  hint?: React.ReactNode;
  labelAction?: React.ReactNode;
  showPasswordToggle?: boolean;
};

export function Field({
  label,
  name,
  errors,
  hint,
  labelAction,
  showPasswordToggle = false,
  id,
  className,
  type,
  onKeyDown,
  onKeyUp,
  onBlur,
  ...props
}: FieldProps) {
  const t = useT();
  const [showPassword, setShowPassword] = useState(false);
  const [capsLock, setCapsLock] = useState(false);

  const inputId = id ?? name;
  const error = errors?.[0];
  const descriptionId = `${inputId}-description`;
  const description = error ? t(error) : hint;

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  function checkCapsLock(event: React.KeyboardEvent<HTMLInputElement>) {
    // Browser autofill can send key events without getModifierState.
    if (isPassword)
      setCapsLock(event.nativeEvent.getModifierState?.("CapsLock") ?? false);
  }

  return (
    <div className="grid gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label
          htmlFor={inputId}
          className="font-mono text-xs"
        >
          {label}
        </label>
        {labelAction}
      </div>

      <div className="relative">
        <input
          id={inputId}
          name={name}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={description ? descriptionId : undefined}
          className={cn(
            "h-11 w-full border border-line bg-surface px-3.5 text-sm text-ink transition-colors outline-none",
            "placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20",
            "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20",
            showPasswordToggle && isPassword && "pr-11",
            className,
          )}
          onKeyDown={(event) => {
            checkCapsLock(event);
            onKeyDown?.(event);
          }}
          onKeyUp={(event) => {
            checkCapsLock(event);
            onKeyUp?.(event);
          }}
          onBlur={(event) => {
            setCapsLock(false);
            onBlur?.(event);
          }}
          {...props}
        />

        {showPasswordToggle && isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? t("Hide password") : t("Show password")}
            aria-pressed={showPassword}
            className="absolute inset-y-0 right-0 flex items-center justify-center px-3 text-ink-subtle transition-colors hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-accent"
          >
            {showPassword ? (
              <EyeOff size={18} aria-hidden="true" />
            ) : (
              <Eye size={18} aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {isPassword ? (
        <p role="status" className="text-xs leading-snug text-ink empty:hidden">
          {capsLock ? t("Caps Lock is on.") : null}
        </p>
      ) : null}

      {description ? (
        <p
          id={descriptionId}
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
