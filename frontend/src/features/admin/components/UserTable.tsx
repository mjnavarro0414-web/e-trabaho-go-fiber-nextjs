import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/Table";
import { parseRoles, roleLabels } from "@/lib/authentication/permissions";
import { cn, formatDate } from "@/lib/utils";

import type { UserSort } from "../user-sort";
import { UserActions } from "./UserActions";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  role?: string | null;
  banned?: boolean | null;
  createdAt: Date;
};

const badge =
  "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap";

function Status({ user }: { user: AdminUser }) {
  const [label, className, dot] = user.banned
    ? ["Suspended", "border-transparent bg-danger-soft text-danger", "bg-danger"]
    : user.emailVerified
      ? ["Active", "border-line", "bg-[#3f8f4f]"]
      : ["Unverified", "border-line text-ink-muted", "bg-ink-subtle/50"];
  return (
    <span className={cn(badge, className)}>
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", dot)} />
      {label}
    </span>
  );
}

/** A column heading that sorts by its column, and flips when it already does. */
function SortableHead({
  by,
  sort,
  sortHref,
  children,
}: {
  by: UserSort["by"];
  sort: UserSort;
  sortHref: (sort: UserSort) => string;
  children: React.ReactNode;
}) {
  const active = sort.by === by;
  const ascending = sort.direction === "asc";
  const Icon = !active ? ChevronsUpDown : ascending ? ArrowUp : ArrowDown;
  return (
    <TableHead
      aria-sort={active ? (ascending ? "ascending" : "descending") : undefined}
    >
      <Link
        href={sortHref({ by, direction: active && ascending ? "desc" : "asc" })}
        scroll={false}
        className={cn(
          "-mx-2 inline-flex h-8 items-center gap-2 rounded-md px-2 transition-colors hover:bg-accent-soft hover:text-ink",
          active && "text-ink",
        )}
      >
        {children}
        <Icon aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
      </Link>
    </TableHead>
  );
}

export function UserTable({
  users,
  currentUserId,
  canSetRole,
  canBan,
  sort,
  sortHref,
}: {
  users: AdminUser[];
  currentUserId: string;
  canSetRole: boolean;
  canBan: boolean;
  sort: UserSort;
  /** Link to this list sorted another way. */
  sortHref: (sort: UserSort) => string;
}) {
  const sorting = { sort, sortHref };
  return (
    <Table className={users.length > 0 ? "min-w-[40rem]" : undefined}>
      <TableHeader>
        <TableRow>
          <SortableHead by="name" {...sorting}>
            User
          </SortableHead>
          <TableHead>Role</TableHead>
          <TableHead>Status</TableHead>
          <SortableHead by="createdAt" {...sorting}>
            Joined
          </SortableHead>
          <TableHead className="w-14">
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {users.length === 0 ? (
          <TableRow>
            <TableCell colSpan={5} className="h-32 text-center text-ink-muted">
              No users found.
            </TableCell>
          </TableRow>
        ) : null}
        {users.map((user) => {
          const isSelf = user.id === currentUserId;
          const role = parseRoles(user.role)[0]!;
          return (
            <TableRow key={user.id} className="hover:bg-accent-soft/50">
              <TableCell>
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-9 shrink-0 place-items-center rounded-full bg-accent-soft text-xs font-medium uppercase"
                  >
                    {(user.name || user.email).charAt(0)}
                  </span>
                  <div className="max-w-60 min-w-0">
                    <p className="flex gap-1.5 font-medium">
                      <span className="truncate" title={user.name || user.email}>
                        {user.name || user.email}
                      </span>
                      {isSelf ? (
                        <span className="font-normal text-ink-subtle">(you)</span>
                      ) : null}
                    </p>
                    {user.name ? (
                      <p className="truncate text-ink-muted" title={user.email}>
                        {user.email}
                      </p>
                    ) : null}
                  </div>
                </div>
              </TableCell>
              <TableCell>
                <span
                  className={cn(
                    badge,
                    role === "user"
                      ? "border-line text-ink-muted"
                      : "border-transparent bg-accent text-btn-ink",
                  )}
                >
                  {roleLabels[role]}
                </span>
              </TableCell>
              <TableCell>
                <Status user={user} />
              </TableCell>
              <TableCell className="whitespace-nowrap text-ink-muted tabular-nums">
                {formatDate(user.createdAt)}
              </TableCell>
              <TableCell className="py-2 text-right">
                {!isSelf && (canSetRole || canBan) ? (
                  <UserActions
                    userId={user.id}
                    email={user.email}
                    role={role}
                    banned={Boolean(user.banned)}
                    canSetRole={canSetRole}
                    canBan={canBan}
                  />
                ) : null}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
