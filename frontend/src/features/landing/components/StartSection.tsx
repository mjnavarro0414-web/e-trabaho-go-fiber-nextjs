"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";

import { Hall, House, Palm, Picture, Store, Tree } from "@/components/art";
import { CornerTicks } from "@/components/site/CornerTicks";
import { Eyebrow } from "@/components/site/Eyebrow";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

const starts = [
  {
    note: say("Offer or hire"),
    title: say("Local services"),
    text: say("Post the work you can do, or the help you need at home. You agree on the price and schedule directly."),
    href: routes.jobs,
    art: (
      <>
        <g transform="translate(-112 0)"><Palm h={128} t={0.4} /></g>
        <g transform="translate(-4 0)"><House roof="repair" /></g>
      </>
    ),
  },
  {
    note: say("Coming later"),
    title: say("Company jobs"),
    text: say("Openings from businesses in and around town. Companies can register now, so an admin can approve them first."),
    href: routes.signUp,
    art: (
      <>
        <g transform="translate(116 0)"><Tree t={0.4} /></g>
        <g transform="translate(-22 0)"><Store /></g>
      </>
    ),
  },
  {
    note: say("Coming later"),
    title: say("LGU jobs"),
    text: say("Openings at the municipal government. Offices can register now, so an admin can approve them first."),
    href: routes.signUp,
    art: <Hall />,
  },
];

/**
 * Three ways in, as a large list. On wide screens one framed drawing follows
 * the row being pointed at or focused; on small ones each row has its own.
 */
export function StartSection() {
  const t = useT();
  const [active, setActive] = useState(0);

  return (
    <section
      aria-labelledby="start-title"
      className="mx-auto w-full max-w-[80rem] px-6 py-16 md:px-10 md:py-24"
    >
      <Eyebrow as="h2" id="start-title">
        {t("Start here")}
      </Eyebrow>
      <div className="mt-10 grid gap-x-16 lg:grid-cols-2">
        <div
          data-sketch
          className="relative border border-line max-lg:hidden"
        >
          <CornerTicks />
          {/* A new key redraws the picture from its first line. */}
          <div className="absolute inset-0 overflow-clip">
            <Picture key={active} tall className="block size-full">
              {starts[active].art}
            </Picture>
          </div>
        </div>

        <ul className="border-t border-line">
          {starts.map(({ note, title, text, href, art }, i) => (
            <li key={title} className="border-b border-line">
              <Link
                href={href}
                onPointerEnter={() => setActive(i)}
                onFocus={() => setActive(i)}
                className="group block py-8 lg:py-7"
              >
                <span
                  data-sketch
                  className="mb-7 block overflow-clip border border-line lg:hidden"
                >
                  <Picture className="block h-auto w-full">{art}</Picture>
                </span>
                <span className="label block text-ink-muted">{t(note)}</span>
                <span className="mt-3 flex items-center justify-between gap-6">
                  <span
                    className={cn(
                      "display text-[clamp(2.5rem,4.6vw,3.75rem)] transition-[color,translate] duration-500 ease-out",
                      i === active
                        ? "motion-safe:lg:translate-x-3"
                        : "lg:text-ink-subtle",
                    )}
                  >
                    {t(title)}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "grid size-12 shrink-0 place-items-center border transition-colors duration-300",
                      i === active
                        ? "border-ink/35 lg:border-accent lg:bg-accent lg:text-btn-ink"
                        : "border-ink/35",
                    )}
                  >
                    <ArrowRight strokeWidth={1.5} className="size-5" />
                  </span>
                </span>
                <span className="mt-4 block max-w-lg leading-relaxed text-ink-muted">
                  {t(text)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
