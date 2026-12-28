import type { Metadata } from "next";

import { Overview } from "@/features/admin/components/Overview";
import { getSiteOverview } from "@/features/admin/overview";
import { manilaToday } from "@/features/jobs/dates";
import { countOpenReports } from "@/features/safety/reports";
import { requirePermission } from "@/lib/authentication/session";

export const instant = false;

export const metadata: Metadata = { title: "Admin overview" };

export default async function AdminPage() {
  const { user } = await requirePermission({ provider: ["review"] });
  const today = manilaToday();
  const [data, openReports] = await Promise.all([
    getSiteOverview(today),
    countOpenReports(user.id),
  ]);
  return <Overview data={data} openReports={openReports} today={today} />;
}
