"use client";

import type { LucideIcon } from "lucide-react";
import Link from "next/link";

import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export type TabItem = { href: string; label: string; icon: LucideIcon; badge?: number };

const tab =
  "group/tab relative flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-1 text-xs font-medium -outline-offset-4 transition-colors duration-200";

/**
 * Main navigation on small screens: a bar along the bottom edge. The last tab
 * is a button for everything that doesn't fit, and is the marked one on pages
 * without a tab of their own. Leave room under the page with `pb-28`.
 */
export function BottomTabs({
  tabs,
  current,
  more,
}: {
  tabs: readonly TabItem[];
  /** The href of the link for this page, whether or not it is a tab. */
  current: string | undefined;
  more: { label: string; icon: LucideIcon; onOpen: () => void };
}) {
  const t = useT();
  const found = tabs.findIndex(({ href }) => href === current);
  const active = found >= 0 ? found : tabs.length;
  const count = tabs.length + 1;

  return (
    <nav
      aria-label={t("Main")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg lg:hidden"
    >
      <div className="relative mx-auto max-w-lg px-2">
        <div className="relative">
          <span
            aria-hidden="true"
            className="absolute top-2 left-0 flex justify-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
            style={{
              width: `${100 / count}%`,
              transform: `translateX(${active * 100}%)`,
            }}
          >
            <span className="h-8 w-14 rounded-full bg-ink" />
          </span>
          <ul
            className="relative grid"
            style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
          >
            {tabs.map(({ href, label, icon, badge }, index) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={index === active ? "page" : undefined}
                  className={cn(tab, index === active ? "text-ink" : "text-ink-muted")}
                >
                  <TabFace icon={icon} label={label} badge={badge} active={index === active} />
                </Link>
              </li>
            ))}
            <li>
              <button
                type="button"
                aria-haspopup="dialog"
                onClick={more.onOpen}
                className={cn(tab, active === tabs.length ? "text-ink" : "text-ink-muted")}
              >
                <TabFace
                  icon={more.icon}
                  label={more.label}
                  active={active === tabs.length}
                />
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

/** How many things are new, next to a link. Nothing when there are none. */
export function NavBadge({ count, className }: { count?: number; className?: string }) {
  const t = useT();
  if (!count) return null;
  return (
    <span
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-full bg-[var(--art-sun)] px-1 font-mono text-[0.6875rem] leading-none text-ink",
        className,
      )}
    >
      {count > 99 ? "99+" : count}
      <span className="sr-only"> {t("unread")}</span>
    </span>
  );
}

function TabFace({
  icon: Icon,
  label,
  badge,
  active,
}: {
  icon: LucideIcon;
  label: string;
  badge?: number;
  active: boolean;
}) {
  return (
    <>
      <span className="relative grid h-8 w-14 place-items-center">
        <Icon
          aria-hidden="true"
          strokeWidth={1.5}
          className={cn(
            "size-5 transition duration-200 ease-out motion-safe:group-active/tab:scale-85",
            active && "text-btn-ink",
          )}
        />
        <NavBadge count={badge} className="absolute -top-1 right-0" />
      </span>
      <span className="leading-none">{label}</span>
    </>
  );
}
