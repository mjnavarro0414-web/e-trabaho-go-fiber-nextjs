import { cn } from "@/lib/utils";

/** Small label with a short rule in front, above headings. */
export function Eyebrow({
  as: Tag = "p",
  className,
  children,
  ...props
}: React.ComponentProps<"p"> & { as?: "p" | "h2" }) {
  return (
    <Tag
      className={cn("label flex items-center gap-4 text-ink-muted", className)}
      {...props}
    >
      <span aria-hidden="true" className="h-px w-10 shrink-0 bg-current" />
      {children}
    </Tag>
  );
}
