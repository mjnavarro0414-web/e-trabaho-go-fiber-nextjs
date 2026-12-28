import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { SIDEBAR_COLLAPSED, SIDEBAR_COOKIE } from "@/features/admin/sidebar-state";
import { countUnread } from "@/features/messages/messages";
import { MemberNav } from "@/features/navigation/MemberNav";
import { can, parseRoles, roleLabels } from "@/lib/authentication/permissions";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";

export const instant = false;

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // proxy.ts only checks that a cookie exists; this validates the session.
  // Pages and server actions still check for themselves.
  const { user } = await requireSession();
  const canRunSite = can(user.role, { provider: ["review"] });

  // Nobody uses the site before finishing onboarding, except the people who
  // run it, who don't need a profile to do their work.
  const [{ profile, provider }, unread] = await Promise.all([
    getAccount(user.id),
    countUnread(user.id),
  ]);
  if (!profile && !canRunSite) redirect(routes.onboarding);

  if (canRunSite) {
    const sidebar = (await cookies()).get(SIDEBAR_COOKIE)?.value;
    return (
      <div className="min-h-dvh lg:flex">
        <AdminSidebar
          email={user.email}
          roleLabel={parseRoles(user.role).map((role) => roleLabels[role]).join(", ")}
          canListUsers={can(user.role, { user: ["list"] })}
          unread={unread}
          defaultCollapsed={sidebar === SIDEBAR_COLLAPSED}
        />
        <main className="min-w-0 flex-1 px-6 pt-10 pb-28 lg:px-10 lg:pb-10">
          <div className="mx-auto max-w-5xl">{children}</div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <MemberNav
        name={profile?.displayName || user.name}
        email={user.email}
        isProvider={provider !== null}
        unread={unread}
      />
      <main className="mx-auto max-w-5xl px-6 pt-10 pb-28 lg:pb-10">{children}</main>
    </div>
  );
}
