"use client";

import {
  BriefcaseBusiness,
  CalendarDays,
  ChevronDown,
  Ellipsis,
  House,
  LayoutDashboard,
  MessageSquare,
  Newspaper,
  Search,
  Settings,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";

import { BottomTabs, NavBadge, type TabItem } from "@/components/ui/BottomTabs";
import { SignOutRow } from "@/features/authentication/components/SignOutRow";
import { LanguageSwitch } from "@/components/ui/LanguageSwitch";
import { say } from "@/lib/i18n/translate";
import { useT } from "@/lib/i18n/client";
import { findCurrentHref } from "@/lib/navigation";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const dashboard: TabItem = { href: routes.dashboard, label: say("Dashboard"), icon: House };
const findHelp: TabItem = { href: routes.providers, label: say("Find help"), icon: Search };
const messages: TabItem = { href: routes.messages, label: say("Messages"), icon: MessageSquare };
const posts: TabItem = { href: routes.posts, label: say("Posts"), icon: Newspaper };
const profile: TabItem = { href: routes.profile, label: say("Profile"), icon: UserRound };
const settings: TabItem = { href: routes.settings, label: say("Settings"), icon: Settings };

type MenuGroup = { title?: string; items: TabItem[] };
/** `tabs` are always in view; `more` is behind the account menu. */
type MemberMenu = { tabs: TabItem[]; more: MenuGroup[] };

const clientMenu: MemberMenu = {
  tabs: [
    dashboard,
    findHelp,
    { href: routes.bookings, label: say("Bookings"), icon: CalendarDays },
    messages,
  ],
  more: [{ items: [posts, profile, settings] }],
};
/** Finding work comes first; hiring someone else is still there, further on. */
const providerMenu: MemberMenu = {
  tabs: [
    dashboard,
    { href: routes.jobs, label: say("Job board"), icon: BriefcaseBusiness },
    messages,
    posts,
  ],
  more: [
    { items: [profile, settings] },
    {
      title: say("Hiring someone"),
      items: [
        findHelp,
        // Their own jobs are on the dashboard; this is who they hired.
        { href: routes.bookings, label: say("People you booked"), icon: CalendarDays },
        { href: routes.client, label: say("Client dashboard"), icon: LayoutDashboard },
      ],
    },
  ],
};

/**
 * Navigation for clients and service providers. The main pages are links along
 * the top on wide screens and tabs along the bottom on small ones; the rest is
 * in the account menu, or a sheet on small screens.
 */
export function MemberNav({
  name: givenName,
  email,
  isProvider,
  unread,
}: {
  /** Their email stands in when there is none. */
  name?: string | null;
  email: string;
  isProvider: boolean;
  /** Messages they haven't opened. */
  unread: number;
}) {
  const t = useT();
  const name = givenName?.trim() || email;
  const menu = isProvider ? providerMenu : clientMenu;
  const tabs = menu.tabs.map((item) => ({
    ...item,
    label: t(item.label),
    badge: item.href === routes.messages ? unread : undefined,
  }));
  const pathname = usePathname();
  const current = findCurrentHref(
    [...tabs, ...menu.more.flatMap(({ items }) => items)].map(({ href }) => href),
    pathname,
  );
  const active = tabs.findIndex(({ href }) => href === current);
  const account = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const closeSheet = () => sheet.current?.close();

  return (
    <>
      <header className="border-b border-line bg-surface max-lg:sticky max-lg:top-0 max-lg:z-30">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-x-8 px-6 lg:h-16">
          <Link
            href={routes.dashboard}
            className="font-serif text-xl font-light tracking-tight whitespace-nowrap"
          >
            {siteConfig.name}
          </Link>

          {/* Equal columns, so the line's place follows from the link's. */}
          <nav aria-label={t("Main")} className="relative h-full max-lg:hidden">
            <ul className="grid h-full auto-cols-[7rem] grid-flow-col">
              {tabs.map(({ href, label, badge }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={href === current ? "page" : undefined}
                    className={cn(
                      "flex h-full items-center justify-center gap-1.5 font-mono text-xs font-medium whitespace-nowrap uppercase -outline-offset-4 transition-colors hover:text-ink",
                      href === current ? "text-ink" : "text-ink-muted",
                    )}
                  >
                    {label}
                    <NavBadge count={badge} />
                  </Link>
                </li>
              ))}
            </ul>
            <span
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute -bottom-px left-0 w-28 px-4 transition duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                active < 0 && "opacity-0",
              )}
              style={{ transform: `translateX(${Math.max(active, 0) * 100}%)` }}
            >
              <span className="block h-0.5 bg-ink" />
            </span>
          </nav>

          <div className="group/account ml-auto max-lg:hidden">
            <button
              type="button"
              popoverTarget="account-menu"
              aria-label={t("Account menu")}
              className="flex h-11 cursor-pointer items-center gap-2 rounded-full pr-2 pl-1 text-ink-muted transition-colors hover:bg-accent-soft hover:text-ink"
            >
              <Initial name={name} marked={active < 0 && current !== undefined} />
              <ChevronDown
                aria-hidden="true"
                strokeWidth={1.5}
                className="size-4 transition-transform duration-200 group-has-[:popover-open]/account:rotate-180 motion-reduce:transition-none"
              />
            </button>
            <div
              ref={account}
              id="account-menu"
              popover="auto"
              className="row-menu w-64 rounded-lg border border-line bg-surface p-1.5 text-ink shadow-md"
            >
              <Person name={name} email={email} className="px-3.5 pt-2 pb-3" />
              <MenuGroups
                groups={menu.more}
                current={current}
                onNavigate={() => account.current?.hidePopover()}
              />
            </div>
          </div>
        </div>
      </header>

      <BottomTabs
        tabs={tabs}
        current={current}
        more={{
          label: t("More"),
          icon: Ellipsis,
          onOpen: () => sheet.current?.showModal(),
        }}
      />

      <dialog
        ref={sheet}
        aria-label={t("More")}
        className="nav-panel nav-sheet"
        // The content fills the dialog, so only the backdrop hits it directly.
        onClick={(event) => {
          if (event.target === event.currentTarget) closeSheet();
        }}
      >
        <div className="mx-auto max-w-lg px-3 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
          <div className="flex items-start gap-3 pb-3 pl-3.5">
            <Person name={name} email={email} className="flex-1 pt-1" />
            <button
              type="button"
              aria-label={t("Close")}
              onClick={closeSheet}
              className="grid size-11 shrink-0 cursor-pointer place-items-center"
            >
              <X aria-hidden="true" strokeWidth={1.5} className="size-5" />
            </button>
          </div>
          <MenuGroups groups={menu.more} current={current} onNavigate={closeSheet} />
        </div>
      </dialog>
    </>
  );
}

/** Their first letter in a circle, filled in on pages from the account menu. */
function Initial({ name, marked }: { name: string; marked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 place-items-center rounded-full text-sm font-medium uppercase transition-colors",
        marked ? "bg-ink text-btn-ink" : "bg-accent-soft text-ink",
      )}
    >
      {name.charAt(0)}
    </span>
  );
}

function Person({
  name,
  email,
  className,
}: {
  name: string;
  email: string;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0 text-sm", className)}>
      <p className="truncate font-medium" title={name}>
        {name}
      </p>
      <p className="truncate text-ink-muted" title={email}>
        {email}
      </p>
    </div>
  );
}

/** The links behind the account menu, and signing out. */
function MenuGroups({
  groups,
  current,
  onNavigate,
}: {
  groups: MenuGroup[];
  current: string | undefined;
  onNavigate: () => void;
}) {
  const t = useT();
  return (
    <>
      {groups.map(({ title, items }) => (
        <div key={title ?? "account"} className="border-t border-line py-1.5">
          {title ? (
            <p className="px-3.5 pt-2 pb-1.5 text-xs text-ink-subtle">{t(title)}</p>
          ) : null}
          <ul aria-label={title && t(title)}>
            {items.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  onClick={onNavigate}
                  aria-current={href === current ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3.5 rounded-md px-3.5 text-sm font-medium -outline-offset-2 transition-colors",
                    href === current
                      ? "bg-ink text-btn-ink focus-visible:outline-btn-ink"
                      : "text-ink-muted hover:bg-accent-soft hover:text-ink",
                  )}
                >
                  <Icon aria-hidden="true" strokeWidth={1.5} className="size-5" />
                  {t(label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <div className="border-t border-line pt-1.5">
        <LanguageSwitch className="flex h-11 w-full items-center px-3.5 normal-case" />
      <SignOutRow className="rounded-md" />
      </div>
    </>
  );
}
