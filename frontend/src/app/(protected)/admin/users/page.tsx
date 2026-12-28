import { Search } from "lucide-react";
import type { Metadata } from "next";
import Form from "next/form";
import { headers } from "next/headers";
import Link from "next/link";

import { auth } from "@/lib/authentication/auth";
import { can } from "@/lib/authentication/permissions";
import { routes } from "@/lib/routes";
import { requirePermission } from "@/lib/authentication/session";
import { buttonStyles } from "@/styles/button-styles";
import { UserTable } from "@/features/admin/components/UserTable";
import {
  isDefaultUserSort,
  parseUserSort,
  type UserSort,
} from "@/features/admin/user-sort";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = { title: "Users" };

const PAGE_SIZE = 25;

const smallButton = buttonStyles({
  variant: "secondary",
  size: "sm",
  className: "rounded-md",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  // Fresh database check; users without the permission get a 404.
  const session = await requirePermission({ user: ["list"] });

  const params = await searchParams;
  const query =
    typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const page = Math.max(
    1,
    Number.parseInt(typeof params.page === "string" ? params.page : "1", 10) ||
      1,
  );
  const sort = parseUserSort(params.sort, params.dir);

  const { users, total } = await auth.api.listUsers({
    query: {
      limit: PAGE_SIZE,
      offset: (page - 1) * PAGE_SIZE,
      sortBy: sort.by,
      sortDirection: sort.direction,
      ...(query
        ? {
            searchValue: query,
            searchField: "email" as const,
            searchOperator: "contains" as const,
          }
        : {}),
    },
    headers: await headers(),
  });

  const listHref = (target: number, order: UserSort = sort) => {
    const search = new URLSearchParams();
    if (query) search.set("q", query);
    if (!isDefaultUserSort(order)) {
      search.set("sort", order.by);
      search.set("dir", order.direction);
    }
    if (target > 1) search.set("page", String(target));
    const qs = search.toString();
    return qs ? `${routes.adminUsers}?${qs}` : routes.adminUsers;
  };

  const from = total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const to = Math.min(page * PAGE_SIZE, total);

  return (
    <>
      <h1 className="display text-4xl">Users</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Changing a role or suspending someone signs them out on every device.
      </p>

      <Form
        action={routes.adminUsers}
        role="search"
        className="mt-8 mb-4 flex max-w-md gap-2"
      >
        {isDefaultUserSort(sort) ? null : (
          <>
            <input type="hidden" name="sort" value={sort.by} />
            <input type="hidden" name="dir" value={sort.direction} />
          </>
        )}
        <label htmlFor="q" className="sr-only">
          Search by email
        </label>
        <div className="relative min-w-0 flex-1">
          <Search
            aria-hidden="true"
            strokeWidth={1.5}
            className="pointer-events-none absolute top-2.5 left-3 size-4 text-ink-subtle"
          />
          <input
            key={query}
            id="q"
            name="q"
            type="search"
            maxLength={100}
            defaultValue={query}
            placeholder="Search by email"
            className="h-9 w-full rounded-md border border-line bg-surface pr-3 pl-9 text-sm outline-none placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20"
          />
        </div>
        <button type="submit" className={cn(smallButton, "cursor-pointer")}>
          Search
        </button>
      </Form>

      <UserTable
        users={users}
        currentUserId={session.user.id}
        canSetRole={can(session.user.role, { user: ["set-role"] })}
        canBan={can(session.user.role, { user: ["ban"] })}
        sort={sort}
        sortHref={(order) => listHref(1, order)}
      />

      <div className="mt-4 flex items-center justify-between gap-4 text-sm text-ink-muted">
        <p>{total === 0 ? "No users" : `Showing ${from}–${to} of ${total}`}</p>
        <nav aria-label="Pages" className="flex gap-2">
          <PagerLink href={page > 1 ? listHref(page - 1) : null}>
            Previous
          </PagerLink>
          <PagerLink href={to < total ? listHref(page + 1) : null}>Next</PagerLink>
        </nav>
      </div>
    </>
  );
}

/** Greyed out, but still there, when there is no page to go to. */
function PagerLink({
  href,
  children,
}: {
  href: string | null;
  children: React.ReactNode;
}) {
  return href ? (
    <Link href={href} className={smallButton}>
      {children}
    </Link>
  ) : (
    <span
      aria-disabled="true"
      className={cn(smallButton, "pointer-events-none opacity-50")}
    >
      {children}
    </span>
  );
}
