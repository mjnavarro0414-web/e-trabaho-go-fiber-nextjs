"use client";

import { LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";

import { signOutAction } from "@/actions/auth";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** Sign out as a full-width row with an icon, for menus. */
export function SignOutRow(props: RowProps) {
  return (
    <form action={signOutAction}>
      <Row {...props} />
    </form>
  );
}

type RowProps = { title?: string; className?: string; textClassName?: string };

function Row({ title, className, textClassName }: RowProps) {
  const t = useT();
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      aria-busy={pending}
      title={title}
      className={cn(
        "group/out flex h-11 w-full cursor-pointer items-center gap-3.5 px-3.5 text-sm font-medium text-ink-muted -outline-offset-2 transition-colors duration-200 hover:bg-danger-soft hover:text-danger disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      <LogOut
        aria-hidden="true"
        strokeWidth={1.5}
        className="size-5 shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover/out:translate-x-0.5"
      />
      <span className={textClassName}>{pending ? t("Signing out…") : t("Sign out")}</span>
    </button>
  );
}
