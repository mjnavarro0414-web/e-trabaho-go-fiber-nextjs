"use client";

import {
  BadgeCheck,
  Building2,
  CalendarDays,
  Flag,
  ChevronLeft,
  House,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Newspaper,
  Search,
  Settings,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { BottomTabs, NavBadge, type TabItem } from "@/components/ui/BottomTabs";
import { SignOutRow } from "@/features/authentication/components/SignOutRow";
import { findCurrentHref } from "@/lib/navigation";
import { routes } from "@/lib/routes";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

import { SIDEBAR_COLLAPSED, SIDEBAR_COOKIE } from "../sidebar-state";

type NavGroup = { title: string; items: TabItem[] };

type SidebarProps = {
  email: string;
  roleLabel: string;
  /** Whether to link the users page, which only owners can open. */
  canListUsers: boolean;
  /** Messages they haven't opened. */
  unread: number;
};

/* Row heights in rem. The highlight's position is worked out from these. */
const TITLE_HEIGHT = 2.75;
const ITEM_HEIGHT = 2.75;

function navGroups({ canListUsers, unread }: Pick<SidebarProps, "canListUsers" | "unread">): NavGroup[] {
  return [
    {
      title: "Manage",
      items: [
        { href: routes.admin, label: "Overview", icon: LayoutDashboard },
        ...(canListUsers
          ? [{ href: routes.adminUsers, label: "Users", icon: UsersRound }]
          : []),
        { href: routes.adminProviders, label: "Providers", icon: BadgeCheck },
        { href: routes.adminAccounts, label: "Approvals", icon: Building2 },
        { href: routes.adminReports, label: "Reports", icon: Flag },
      ],
    },
    {
      title: "My account",
      items: [
        { href: routes.dashboard, label: "Dashboard", icon: House },
        { href: routes.providers, label: "Find help", icon: Search },
        { href: routes.bookings, label: "Bookings", icon: CalendarDays },
        { href: routes.messages, label: "Messages", icon: MessageSquare, badge: unread },
        { href: routes.posts, label: "Posts", icon: Newspaper },
        { href: routes.profile, label: "Profile", icon: UserRound },
        { href: routes.settings, label: "Settings", icon: Settings },
      ],
    },
  ];
}

const findCurrent = (groups: NavGroup[], pathname: string) =>
  findCurrentHref(
    groups.flatMap(({ items }) => items.map(({ href }) => href)),
    pathname,
  );

/** How far down the list a link sits, in rem. */
function offsetOf(groups: NavGroup[], href: string | undefined) {
  let top = 0;
  for (const group of groups) {
    top += TITLE_HEIGHT;
    const index = group.items.findIndex((item) => item.href === href);
    if (index >= 0) return top + index * ITEM_HEIGHT;
    top += group.items.length * ITEM_HEIGHT;
  }
  return null;
}

function rememberCollapsed(collapsed: boolean) {
  document.cookie = collapsed
    ? `${SIDEBAR_COOKIE}=${SIDEBAR_COLLAPSED}; path=/; max-age=31536000; samesite=lax`
    : `${SIDEBAR_COOKIE}=; path=/; max-age=0; samesite=lax`;
}

/**
 * Navigation for the people who run the site: a sidebar that folds down to its
 * icons on wide screens. On small ones, tabs along the bottom for managing the
 * site, the last of which opens the same sidebar as a drawer.
 */
export function AdminSidebar({
  defaultCollapsed,
  ...props
}: SidebarProps & { defaultCollapsed: boolean }) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const drawer = useRef<HTMLDialogElement>(null);
  const groups = navGroups(props);
  const current = findCurrent(groups, usePathname());
  const close = () => drawer.current?.close();

  const toggle = () => {
    setCollapsed(!collapsed);
    rememberCollapsed(!collapsed);
  };

  return (
    <>
      <aside
        data-collapsed={collapsed}
        className="group/side sticky top-0 z-30 h-dvh w-64 shrink-0 border-r border-line bg-surface transition-[width] duration-300 ease-out data-[collapsed=true]:w-18 motion-reduce:transition-none max-lg:hidden"
      >
        <SidebarContent {...props} collapsed={collapsed} />
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label="Full sidebar"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute top-6 -right-3.5 grid size-7 cursor-pointer place-items-center rounded-full border border-line bg-surface text-ink-muted transition-colors hover:border-ink hover:bg-ink hover:text-btn-ink"
        >
          <ChevronLeft
            aria-hidden="true"
            strokeWidth={1.75}
            className="size-4 transition-transform duration-300 group-data-[collapsed=true]/side:rotate-180 motion-reduce:transition-none"
          />
        </button>
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center border-b border-line bg-surface px-6 lg:hidden">
        <Link
          href={routes.admin}
          className="font-serif text-xl font-light tracking-tight"
        >
          {siteConfig.name}
        </Link>
      </header>

      <BottomTabs
        tabs={groups[0]!.items}
        current={current}
        more={{
          label: "Menu",
          icon: Menu,
          onOpen: () => drawer.current?.showModal(),
        }}
      />

      <dialog
        ref={drawer}
        aria-label="Menu"
        className="nav-panel nav-drawer"
        // The panel fills the dialog, so only the backdrop hits it directly.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div className="relative h-full">
          <SidebarContent {...props} onNavigate={close} />
          <button
            type="button"
            aria-label="Close menu"
            onClick={close}
            className="absolute top-3.5 right-3 grid size-11 cursor-pointer place-items-center"
          >
            <X aria-hidden="true" strokeWidth={1.5} />
          </button>
        </div>
      </dialog>
    </>
  );
}

/** Text that fades away when the sidebar folds. Screen readers keep it. */
const foldingText =
  "whitespace-nowrap transition-opacity duration-200 group-data-[collapsed=true]/side:opacity-0 motion-reduce:transition-none";

function SidebarContent({
  email,
  roleLabel,
  canListUsers,
  unread,
  collapsed = false,
  onNavigate,
}: SidebarProps & { collapsed?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  const groups = navGroups({ canListUsers, unread });
  const current = findCurrent(groups, pathname);
  const highlight = offsetOf(groups, current);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <Link
        href={routes.admin}
        onClick={onNavigate}
        className="flex h-19 shrink-0 items-center gap-3 px-4.5 -outline-offset-4"
      >
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center bg-ink font-serif text-lg font-light text-btn-ink"
        >
          {siteConfig.name.charAt(0)}
        </span>
        <span className={cn("font-serif text-xl font-light tracking-tight", foldingText)}>
          {siteConfig.name}
        </span>
      </Link>

      <nav
        aria-label="Main"
        className="flex-1 overflow-x-hidden overflow-y-auto px-3 pb-4 [scrollbar-width:none]"
      >
        <div className="relative">
          {highlight === null ? null : (
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bg-ink transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
              style={{
                height: `${ITEM_HEIGHT}rem`,
                transform: `translateY(${highlight}rem)`,
              }}
            />
          )}
          {groups.map((group, groupIndex) => {
            const before = groups
              .slice(0, groupIndex)
              .reduce((sum, { items }) => sum + items.length, 0);
            return (
              <div key={group.title}>
                <h2
                  className="relative flex items-end px-3.5 pb-2 font-mono text-xs text-ink-subtle uppercase"
                  style={{ height: `${TITLE_HEIGHT}rem` }}
                >
                  <span className={foldingText}>{group.title}</span>
                  <span
                    aria-hidden="true"
                    className="absolute bottom-3.5 left-3.5 h-px w-5 bg-line opacity-0 transition-opacity duration-200 group-data-[collapsed=true]/side:opacity-100"
                  />
                </h2>
                <ul>
                  {group.items.map(({ href, label, icon: Icon, badge }, index) => (
                    <li
                      key={href}
                      className="admin-nav-item"
                      style={{ "--i": before + index } as React.CSSProperties}
                    >
                      <Link
                        href={href}
                        onClick={onNavigate}
                        title={collapsed ? label : undefined}
                        aria-current={href === current ? "page" : undefined}
                        className={cn(
                          "group/link relative flex items-center gap-3.5 px-3.5 text-sm font-medium -outline-offset-2 transition-colors duration-200",
                          href === current
                            ? "text-btn-ink focus-visible:outline-btn-ink"
                            : "text-ink-muted hover:bg-accent-soft hover:text-ink",
                        )}
                        style={{ height: `${ITEM_HEIGHT}rem` }}
                      >
                        <Icon
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="size-5 shrink-0 transition-transform duration-300 ease-out motion-safe:group-hover/link:scale-110"
                        />
                        <span className={foldingText}>
                          <span className="block transition-transform duration-300 ease-out motion-safe:group-hover/link:translate-x-1">
                            {label}
                          </span>
                        </span>
                        <NavBadge
                          count={badge}
                          className="ml-auto group-data-[collapsed=true]/side:absolute group-data-[collapsed=true]/side:top-1 group-data-[collapsed=true]/side:right-0.5"
                        />
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </nav>

      <div className="shrink-0 border-t border-line p-3">
        <div className="flex h-13 items-center gap-3 px-1.5" title={collapsed ? email : undefined}>
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft font-mono text-xs font-medium uppercase"
          >
            {email.charAt(0)}
          </span>
          <div className={cn("min-w-0 flex-1", foldingText)}>
            <p className="truncate text-sm">{email}</p>
            <p className="text-xs text-ink-subtle">{roleLabel}</p>
          </div>
        </div>
        <SignOutRow
          title={collapsed ? "Sign out" : undefined}
          textClassName={foldingText}
        />
      </div>
    </div>
  );
}
