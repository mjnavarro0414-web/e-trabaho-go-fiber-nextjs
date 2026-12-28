import type { Metadata } from "next";
import Link from "next/link";

import { formatDay } from "@/features/jobs/dates";
import { formatMessageTime } from "@/features/messages/format";
import { HandleReport } from "@/features/safety/components/HandleReport";
import { getReports, REPORTS_SHOWN, type ReportRow } from "@/features/safety/reports";
import { reportReasons, reportStatuses } from "@/features/safety/types";
import { plural } from "@/features/services/format";
import { can } from "@/lib/authentication/permissions";
import { requirePermission } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";

export const instant = false;

export const metadata: Metadata = { title: "Reports" };

const gone = "Former member";
const link = "underline underline-offset-4 hover:text-ink";

export default async function ReportsPage({
  searchParams,
}: PageProps<"/admin/reports">) {
  const { user } = await requirePermission({ report: ["review"] });
  const view = (await searchParams).view === "handled" ? "handled" : "open";
  const reports = await getReports(user.id, view);
  const canListUsers = can(user.role, { user: ["list"] });

  return (
    <>
      <h1 className="display text-4xl">Reports</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
        Closing a report only records what you decided. Suspend a service
        provider, or remove a post, on its own page. Only owners can suspend a
        whole account. Up to {REPORTS_SHOWN} at a time.
      </p>
      <nav aria-label="Reports" className="mt-8 mb-6 flex gap-7 border-b border-line">
        {(["open", "handled"] as const).map((item) => (
          <Link
            key={item}
            href={item === "open" ? routes.adminReports : `${routes.adminReports}?view=handled`}
            aria-current={item === view ? "page" : undefined}
            className={cn(
              "-mb-px border-b py-3 font-mono text-xs font-medium uppercase",
              item === view
                ? "border-ink text-ink"
                : "border-transparent text-ink-muted hover:text-ink",
            )}
          >
            {item}
          </Link>
        ))}
      </nav>

      {reports.length === 0 ? (
        <p className="border-b border-line py-10 text-center text-sm text-ink-muted">
          {view === "open" ? "No reports are waiting." : "No reports handled yet."}
        </p>
      ) : (
        <ul>
          {reports.map((item) => (
            <li
              key={item.id}
              className="grid gap-6 border-b border-line py-6 md:grid-cols-[1fr_18rem]"
            >
              <div className="min-w-0">
                <p className="label text-ink-muted">{reportReasons[item.reason]}</p>
                <h2 className="mt-2 font-serif text-2xl font-light break-words">
                  {item.reportedName ?? gone}
                </h2>
                <About item={item} canListUsers={canListUsers} />
                <p className="mt-4 leading-relaxed break-words whitespace-pre-line">
                  {item.details}
                </p>
                <p className="mt-2 text-sm break-words text-ink-muted">
                  From {item.reporterName ?? gone}, {formatMessageTime(item.createdAt)}
                </p>
                <Subject item={item} />
              </div>
              {item.status === "open" ? (
                <HandleReport
                  reportId={item.id}
                  about={`${reportReasons[item.reason]}, ${item.reportedName ?? gone}`}
                />
              ) : (
                <div className="min-w-0 text-sm">
                  <p className="font-medium">{reportStatuses[item.status]}</p>
                  <p className="mt-1 text-ink-muted">
                    {item.handlerName ?? gone}
                    {item.handledAt ? `, ${formatMessageTime(item.handledAt)}` : ""}
                  </p>
                  {item.adminNote ? (
                    <p className="mt-3 leading-relaxed break-words whitespace-pre-line">
                      {item.adminNote}
                    </p>
                  ) : null}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** Who was reported, and where an admin can act on it. */
function About({ item, canListUsers }: { item: ReportRow; canListUsers: boolean }) {
  if (!item.reportedId) return null;
  return (
    <p className="mt-2 text-sm leading-relaxed break-words text-ink-muted">
      {item.reportedEmail} · {plural(item.totalAbout ?? 1, "report")} about them
      {item.isBanned
        ? " · Account suspended"
        : item.suspendedAt
          ? " · Service profile suspended"
          : ""}
      {item.isProvider && item.reportedName ? (
        <>
          {" "}·{" "}
          <Link
            href={`${routes.adminProviders}?q=${encodeURIComponent(item.reportedName)}`}
            className={link}
          >
            Service profile
          </Link>
        </>
      ) : null}
      {canListUsers && item.reportedName ? (
        <>
          {" "}·{" "}
          <Link
            href={`${routes.adminUsers}?q=${encodeURIComponent(item.reportedName)}`}
            className={link}
          >
            Account
          </Link>
        </>
      ) : null}
    </p>
  );
}

/** What the report came from. */
function Subject({ item }: { item: ReportRow }) {
  return (
    <>
      {item.post ? (
        <p className="mt-4 text-sm break-words">
          Post:{" "}
          {item.post.status === "open" ? (
            <Link href={`${routes.jobs}/${item.post.id}`} className={link}>
              {item.post.title}
            </Link>
          ) : (
            `${item.post.title} (not on the board)`
          )}
        </p>
      ) : null}
      {item.booking ? (
        <p className="mt-4 text-sm break-words">
          Booking: {formatDay(item.booking.scheduledOn)}, {item.booking.description}
        </p>
      ) : null}
      {item.messages.length > 0 ? (
        <details className="mt-4 text-sm">
          <summary className="cursor-pointer text-ink-muted hover:text-ink">
            Latest {plural(item.messages.length, "message")} before the report
          </summary>
          <ol className="mt-3 grid gap-3 border-l border-line pl-4">
            {item.messages.map((message) => (
              <li key={message.id}>
                <p className="text-xs text-ink-muted">
                  {message.senderName ?? gone}
                  {message.senderId === item.reportedId ? " (reported)" : ""},{" "}
                  {formatMessageTime(message.createdAt)}
                </p>
                <p className="mt-1 leading-relaxed break-words whitespace-pre-line">
                  {message.body}
                </p>
              </li>
            ))}
          </ol>
        </details>
      ) : null}
    </>
  );
}
