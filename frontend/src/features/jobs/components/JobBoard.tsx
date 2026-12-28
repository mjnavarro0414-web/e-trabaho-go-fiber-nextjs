"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { Search } from "lucide-react";
import Link from "next/link";

import { Eyebrow } from "@/components/site/Eyebrow";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

import { routes } from "@/lib/routes";

import { matchesPost, type PostFilters as Filters } from "../match";
import type { JobPost } from "../posts";
import { PostCard } from "./PostCard";

gsap.registerPlugin(useGSAP, Flip);

type IntentFilter = Filters["intent"];

const intentFilters: Array<[IntentFilter, string]> = [
  ["all", say("All posts")],
  ["offer", say("Offered")],
  ["need", say("Needed")],
];

export function JobBoard({
  posts,
  initialQuery,
}: {
  posts: JobPost[];
  initialQuery: string;
}) {
  const t = useT();
  const [filters, setFilters] = useState<Filters>({
    intent: "all",
    query: initialQuery,
  });
  const grid = useRef<HTMLUListElement>(null);
  const before = useRef<Flip.FlipState | null>(null);
  const moving = useRef<gsap.core.Timeline | null>(null);

  const results = posts.filter((post) => matchesPost(post, filters));
  const shown = results.map((post) => post.id).join();

  /** Remembers where the cards are, so they can glide to their new places. */
  function change(next: Partial<Filters>) {
    moving.current?.progress(1);
    before.current = grid.current ? Flip.getState(grid.current.children) : null;
    setFilters((current) => ({ ...current, ...next }));
  }

  // Cards that stay glide over; cards that appear use the CSS entrance.
  useGSAP(
    () => {
      const state = before.current;
      before.current = null;
      if (!state || !grid.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      moving.current = Flip.from(state, {
        targets: grid.current.children,
        duration: 0.55,
        ease: "power3.inOut",
      });
    },
    { dependencies: [shown] },
  );

  return (
    <div className="mx-auto max-w-[80rem] px-6 pt-32 md:px-10 md:pt-40">
      <Eyebrow className="reveal">{t("Job board")}</Eyebrow>
      <div className="mt-6 grid gap-8 lg:grid-cols-[1fr_24rem] lg:items-end lg:gap-16">
        <h1
          className="display reveal text-[clamp(2.75rem,6vw,5rem)]"
          style={{ "--at": "0.1s" } as React.CSSProperties}
        >
          {t("Work around town, posted in one place.")}
        </h1>
        <div className="flex items-center border border-ink/35 transition-colors focus-within:border-ink">
          <label htmlFor="job-search" className="sr-only">
            {t("Search posts")}
          </label>
          <input
            id="job-search"
            type="search"
            value={filters.query}
            onChange={(event) => change({ query: event.target.value })}
            placeholder={t("Work, name or place")}
            className="h-12 w-full min-w-0 bg-transparent px-4 outline-none placeholder:text-ink-subtle"
          />
          <Search aria-hidden="true" strokeWidth={1.5} className="mx-4 size-5 shrink-0" />
        </div>
      </div>

      <div className="sticky top-18 z-20 -mx-6 mt-14 bg-paper px-6 md:-mx-10 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-x-8 border-b border-line">
          <Tabs
            label={t("Offered or needed")}
            options={intentFilters}
            value={filters.intent}
            count={(value) =>
              value === "all"
                ? posts.length
                : posts.filter((post) => post.intent === value).length
            }
            onChange={(intent) => change({ intent })}
          />
          <Link
            href={routes.newPost}
            className={buttonStyles({ size: "sm", className: "my-2.5" })}
          >
            {t("Post work")}
          </Link>
        </div>
      </div>

      <p className="mt-6 text-sm text-ink-muted" aria-live="polite">
        {t(
          results.length === 1
            ? "{n} post. Company and LGU jobs are coming later."
            : "{n} posts. Company and LGU jobs are coming later.",
          { n: results.length },
        )}
      </p>

      <ul ref={grid} className="mt-6 grid gap-6 md:grid-cols-2">
        {results.map((post, i) => (
          <PostCard
            key={post.id}
            post={post}
            order={i}
          />
        ))}
      </ul>

      {posts.length === 0 ? (
        <div className="py-16">
          <p className="display text-4xl">{t("The board is empty.")}</p>
          <p className="mt-4 max-w-md leading-relaxed text-ink-muted">
            {t("Be the first: say what you need done, or what work you can do.")}
          </p>
          <Link href={routes.newPost} className={buttonStyles({ className: "mt-6" })}>
            {t("Write the first post")}
          </Link>
        </div>
      ) : results.length === 0 ? (
        <div className="py-16">
          <p className="display text-4xl">
            {t("No posts match.")}
          </p>
          <button
            type="button"
            onClick={() => change({ intent: "all", query: "" })}
            className={buttonStyles({ className: "mt-6 cursor-pointer" })}
          >
            {t("Show all posts")}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** Text filters with one bar that slides under the chosen option. */
function Tabs<Value extends string>({
  label,
  options,
  value,
  count,
  onChange,
}: {
  label: string;
  options: Array<[Value, string]>;
  value: Value;
  count?: (value: Value) => number;
  onChange: (value: Value) => void;
}) {
  const t = useT();
  const group = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = group.current;
    if (!container) return;
    const place = () => {
      const active = container.querySelector<HTMLElement>("[aria-pressed=true]");
      if (!active || !bar.current) return;
      bar.current.style.width = `${active.offsetWidth}px`;
      bar.current.style.translate = `${active.offsetLeft}px 0`;
    };
    // Also runs once now, and again when the web font changes the widths.
    const observer = new ResizeObserver(place);
    for (const child of container.children) observer.observe(child);
    place();
    return () => observer.disconnect();
  }, [value]);

  return (
    <div className="max-w-full overflow-x-auto [scrollbar-width:none]">
      <div
        ref={group}
        role="group"
        aria-label={label}
        className="relative flex w-max gap-7"
      >
        {options.map(([option, text]) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className={cn(
              "h-14 cursor-pointer font-mono text-xs font-medium whitespace-nowrap uppercase transition-colors focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent",
              option === value ? "text-ink" : "text-ink-muted hover:text-ink",
            )}
          >
            {t(text)}
            {count ? (
              <span className="ml-2 text-ink-subtle">{count(option)}</span>
            ) : null}
          </button>
        ))}
        <span
          ref={bar}
          aria-hidden="true"
          className="absolute bottom-0 left-0 h-px w-0 bg-accent transition-[translate,width] duration-400 ease-out motion-reduce:transition-none"
        />
      </div>
    </div>
  );
}
