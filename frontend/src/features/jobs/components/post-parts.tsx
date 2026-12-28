import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

/** A titled block in a post. */
export function Block({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={className}>
      <h2 className="display text-[1.75rem]">{title}</h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Lines separated by rules, in place of bullets. */
export function RuledList({ items }: { items: string[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item} className="border-b border-line py-3 leading-relaxed">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** The main action, switched off until applying and messaging are built. */
export function PendingAction({
  label,
  note,
  className,
}: {
  label: string;
  note: string;
  className?: string;
}) {
  return (
    <div className={cn("no-print", className)}>
      <button type="button" disabled className={buttonStyles({ className: "h-12 w-full" })}>
        {label}
      </button>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">{note}</p>
    </div>
  );
}
