import { english, type T } from "@/lib/i18n/translate";
import { inTagalog } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

/** Pieces the client and service provider dashboards share. */

const fullDay = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  timeZone: "UTC",
});

/** "Friday, January 15" for a day like "2027-01-15". */
export const formatFullDay = (day: string, t: T = english) =>
  inTagalog(fullDay.format(new Date(day)), t);

export function Stats({
  items,
}: {
  items: (readonly [label: string, value: string | number, note: string])[];
}) {
  return (
    <dl className="grid grid-cols-2 border-l border-line lg:grid-cols-4">
      {items.map(([label, value, note]) => (
        <div key={label} className="flex flex-col border-r border-b border-line p-5">
          <dt className="label text-ink-muted">{label}</dt>
          <dd className="display mt-4 text-4xl">{value}</dd>
          <dd className="mt-2 text-sm text-ink-muted">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-5 border-y border-line py-5 text-base leading-relaxed text-ink-muted">
      {children}
    </p>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="label inline-flex items-center gap-2 border-b border-ink pb-1 hover:text-ink-muted"
    >
      {children}
      <ArrowUpRight aria-hidden="true" strokeWidth={1.5} className="size-4" />
    </Link>
  );
}
