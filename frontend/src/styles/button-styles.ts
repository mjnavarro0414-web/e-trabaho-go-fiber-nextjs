import { cn } from "@/lib/utils";

type ButtonStyleOptions = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  className?: string;
};

const base =
  "inline-flex items-center justify-center gap-3 font-mono font-medium tracking-[0.08em] uppercase whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-60";

const variants = {
  primary: "bg-accent text-btn-ink hover:bg-accent-hover",
  secondary: "border border-ink/35 bg-surface text-ink hover:border-ink",
  ghost: "text-ink-muted hover:text-ink",
} as const;

const sizes = {
  md: "h-11 px-5 text-xs",
  sm: "h-9 px-3 text-xs",
} as const;

/** Shared by <button> and <Link> so both look identical. */
export function buttonStyles({
  variant = "primary",
  size = "md",
  className,
}: ButtonStyleOptions = {}) {
  return cn(base, variants[variant], sizes[size], className);
}
