import Link from "next/link";
import { redirect } from "next/navigation";

import { getAccount } from "@/features/accounts/account";
import { formatDay } from "@/features/jobs/dates";
import { ReportLink } from "@/features/safety/components/ReportLink";
import { Empty } from "@/features/services/components/DashboardParts";
import { ReviewForm } from "@/features/services/components/ReviewForm";
import { formatPrice, timeSlots } from "@/features/services/format";
import { getPastJobs, type PastJob } from "@/features/services/past-jobs";
import { say } from "@/lib/i18n/translate";
import { getT, pageTitle } from "@/lib/i18n/server";
import { requireSession } from "@/lib/authentication/session";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

export const instant = false;

export const generateMetadata = pageTitle("Past jobs");

function statusOf(job: PastJob) {
  if (job.status === "completed") return say("Done");
  if (job.status === "no_show") return say("Reported as a no-show");
  return job.cancelledByMe ? say("You cancelled") : say("Client cancelled");
}

export default async function PastJobsPage({
  searchParams,
}: PageProps<"/dashboard/jobs">) {
  const t = await getT();
  const { user } = await requireSession();
  const { provider } = await getAccount(user.id);
  if (!provider) redirect(routes.dashboard);
  const { page: typed } = await searchParams;
  const page =
    typeof typed === "string" && /^[1-9]\d{0,3}$/.test(typed) ? Number(typed) : 1;
  const { jobs, hasMore } = await getPastJobs(user.id, page);

  return (
    <>
      <Link
        href={routes.dashboard}
        className="font-mono text-xs font-medium text-ink-muted uppercase hover:text-ink"
      >
        <span aria-hidden="true">← </span>
        {t("Dashboard")}
      </Link>
      <h1 className="display mt-8 text-4xl">{t("Past jobs")}</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {t("Jobs you accepted that are done, cancelled or reported as a no-show.")}
      </p>

      {jobs.length === 0 ? (
        <Empty>
          {page > 1 ? t("There are no more jobs.") : t("Finished jobs are listed here.")}
        </Empty>
      ) : (
        <ul className="mt-10 border-t border-line">
          {jobs.map((job) => {
            const name = job.clientName ?? t("Former member");
            return (
              <li
                key={job.id}
                className="grid gap-x-8 gap-y-4 border-b border-line py-6 sm:grid-cols-[8.5rem_1fr] lg:grid-cols-[8.5rem_1fr_16rem]"
              >
                <div className="text-sm">
                  <p className="font-medium">{formatDay(job.scheduledOn, t)}</p>
                  <p className="text-ink-muted">{t(timeSlots[job.timeSlot])}</p>
                </div>
                <div className="min-w-0">
                  <p className="label text-ink-muted">{t(job.category)}</p>
                  <p className="mt-1.5 font-medium break-words">{name}</p>
                  <p className="mt-2 leading-relaxed break-words whitespace-pre-line">
                    {job.description}
                  </p>
                  <p className="mt-2 text-sm break-words text-ink-muted">
                    {job.barangay} ·{" "}
                    {formatPrice(job.priceAmount, job.priceUnit, t) ?? t("No price given")}
                  </p>
                </div>
                <div className="grid min-w-0 content-start justify-items-start gap-4 text-sm sm:col-start-2 lg:col-start-auto">
                  <p
                    className={cn(
                      "px-2 py-1 font-mono text-xs uppercase",
                      job.status === "completed"
                        ? "bg-[var(--art-leaf)]"
                        : "bg-accent-soft text-ink-muted",
                    )}
                  >
                    {t(statusOf(job))}
                  </p>
                  {job.ratingReceived ? (
                    <div className="min-w-0">
                      <p>{t("They gave you {rating} out of 5", { rating: job.ratingReceived })}</p>
                      {job.commentReceived ? (
                        <p className="mt-1.5 leading-relaxed break-words text-ink-muted">
                          {job.commentReceived}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                  {job.ratingGiven ? (
                    <p className="text-ink-muted">{t("You gave {rating} out of 5", { rating: job.ratingGiven })}</p>
                  ) : job.status === "completed" && job.clientName ? (
                    <ReviewForm bookingId={job.id} name={job.clientName} />
                  ) : null}
                  {job.clientName ? (
                    <ReportLink from="booking" id={job.id} name={job.clientName} />
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {page > 1 || hasMore ? (
        <nav aria-label={t("Pages")} className="mt-8 flex flex-wrap gap-3">
          {page > 1 ? (
            <Link
              href={`${routes.pastJobs}?page=${page - 1}`}
              className={buttonStyles({ variant: "secondary" })}
            >
              {t("Newer")}
            </Link>
          ) : null}
          {hasMore ? (
            <Link
              href={`${routes.pastJobs}?page=${page + 1}`}
              className={buttonStyles({ variant: "secondary" })}
            >
              {t("Older")}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
