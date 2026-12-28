import { ArrowRight, CircleCheck, TriangleAlert } from "lucide-react";
import Link from "next/link";

import { Eyebrow } from "@/components/site/Eyebrow";
import { formatDay, manilaDay } from "@/features/jobs/dates";
import { Empty, formatFullDay, Stats } from "@/features/services/components/DashboardParts";
import { bookingStatuses, plural } from "@/features/services/format";
import type { ShownStatus } from "@/features/services/types";
import { routes } from "@/lib/routes";

import { DAYS_TO_ANSWER, LOW_RATING, LOW_RATING_DAYS, type SiteOverview } from "../overview";
import { WeeklyBars } from "./WeeklyBars";

const gone = "Former member";
const findProvider = (name: string) =>
  `${routes.adminProviders}?q=${encodeURIComponent(name)}`;

/** How the whole site is doing: what needs someone first, then the numbers. */
export function Overview({
  data,
  openReports,
  today,
}: {
  data: SiteOverview;
  openReports: number;
  today: string;
}) {
  const { bookings } = data;
  const allBookings = Object.values(bookings).reduce((sum, n) => sum + n, 0);
  const tasks = [
    openReports > 0 && {
      text: `${plural(openReports, "report")} to look at`,
      href: routes.adminReports,
    },
    data.pendingOrganizations > 0 && {
      text: `${plural(data.pendingOrganizations, "organization")} waiting for approval`,
      href: routes.adminAccounts,
    },
    data.stuckTotal > 0 && {
      text: `${plural(data.stuckTotal, "request")} unanswered for ${DAYS_TO_ANSWER} days or more`,
      href: "#stuck",
    },
    data.lowTotal > 0 && {
      text: `${plural(data.lowTotal, "low review")} in the last ${LOW_RATING_DAYS} days`,
      href: "#low",
    },
    data.lateJobs > 0 && {
      text: `${plural(data.lateJobs, "accepted job")} never marked as done`,
      href: null,
    },
  ].filter((task) => task !== false);

  return (
    <>
      <section className="grid border border-line lg:grid-cols-12">
        <div className="p-6 sm:p-10 lg:col-span-5">
          <Eyebrow>{formatFullDay(today)}</Eyebrow>
          <h1 className="display mt-6 text-[clamp(2.25rem,4.5vw,3.25rem)]">
            How the site is doing
          </h1>
        </div>
        <div className="border-t border-line p-6 sm:p-10 lg:col-span-7 lg:border-t-0 lg:border-l">
          <h2 className="label text-ink-muted">Needs attention</h2>
          {tasks.length === 0 ? (
            <p className="mt-5 flex items-center gap-3">
              <CircleCheck aria-hidden="true" strokeWidth={1.5} className="size-5 text-[#3f8f4f]" />
              Nothing right now.
            </p>
          ) : (
            <ul className="mt-4 border-t border-line">
              {tasks.map(({ text, href }) => {
                const line = (
                  <>
                    <TriangleAlert aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                    <span className="flex-1">{text}</span>
                  </>
                );
                return (
                  <li key={text} className="border-b border-line">
                    {href ? (
                      <Link
                        href={href}
                        className="flex items-center gap-3 py-3 underline-offset-4 hover:underline"
                      >
                        {line}
                        <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                      </Link>
                    ) : (
                      <p className="flex items-center gap-3 py-3">{line}</p>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      <Stats
        items={[
          ["Accounts", data.accounts, "Everyone signed up"],
          ["Taking work", data.providers, "Service providers"],
          ["Open posts", data.openPosts, "On the job board"],
          ["Jobs done", bookings.completed, `Of ${plural(allBookings, "booking")}`],
        ]}
      />

      <section className="mt-16">
        <h2 className="display mb-6 text-[1.75rem]">Week by week</h2>
        <div className="grid gap-6 md:grid-cols-2">
          <WeeklyBars title="New accounts" unit="Accounts" weeks={data.joinedByWeek} />
          <WeeklyBars title="Booking requests" unit="Requests" weeks={data.bookedByWeek} />
        </div>
      </section>

      <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="grid min-w-0 content-start gap-14 lg:col-span-7">
          {data.stuck.length > 0 ? (
            <section id="stuck" className="scroll-mt-6">
              <h2 className="display text-[1.75rem]">Waiting too long</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {data.stuckTotal > data.stuck.length
                  ? `The ${data.stuck.length} oldest of ${data.stuckTotal}. `
                  : ""}
                A call to the service provider may help.
              </p>
              <ul className="mt-5 border-t border-line">
                {data.stuck.map((item) => (
                  <li key={item.id} className="border-b border-line py-4">
                    <p className="break-words">
                      {item.clientName ?? gone} is waiting for{" "}
                      {item.providerName ? (
                        <Link
                          href={findProvider(item.providerName)}
                          className="underline decoration-line underline-offset-4 hover:decoration-ink"
                        >
                          {item.providerName}
                        </Link>
                      ) : (
                        gone
                      )}
                    </p>
                    <p className="mt-1 text-sm text-ink-muted">
                      {item.category}, for {formatDay(item.scheduledOn)} · Asked{" "}
                      {plural(item.daysWaiting, "day")} ago
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {data.low.length > 0 ? (
            <section id="low" className="scroll-mt-6">
              <h2 className="display text-[1.75rem]">Low reviews</h2>
              <p className="mt-2 text-sm text-ink-muted">
                {LOW_RATING} stars or fewer, newest first.
              </p>
              <ul className="mt-5 border-t border-line">
                {data.low.map((item) => {
                  const byClient = item.author === "client";
                  const writer = (byClient ? item.clientName : item.providerName) ?? gone;
                  const about = (byClient ? item.providerName : item.clientName) ?? gone;
                  return (
                    <li key={item.key} className="border-b border-line py-4">
                      <p className="break-words">
                        {writer} gave {about} {item.rating} out of 5
                      </p>
                      {item.comment ? (
                        <p className="mt-2 font-serif text-lg leading-snug font-light break-words">
                          {item.comment}
                        </p>
                      ) : null}
                      <p className="mt-1 text-sm text-ink-muted">{item.category}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null}

          <section>
            <h2 className="display text-[1.75rem]">Latest bookings</h2>
            {data.latest.length === 0 ? (
              <Empty>Bookings show up here as people make them.</Empty>
            ) : (
              <ul className="mt-5 border-t border-line">
                {data.latest.map((item) => (
                  <li
                    key={item.id}
                    className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-line py-4"
                  >
                    <div className="min-w-0">
                      <p className="break-words">
                        {item.clientName ?? gone} and {item.providerName ?? gone}
                      </p>
                      <p className="mt-1 text-sm text-ink-muted">{item.category}</p>
                    </div>
                    <p className="text-sm text-ink-muted">
                      <span className="text-ink">{bookingStatuses[item.status]}</span>
                      , {formatDay(manilaDay(item.updatedAt))}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="min-w-0 lg:col-span-5">
          <h2 className="display text-[1.75rem]">Where bookings stand</h2>
          <dl className="mt-5 border-t border-line">
            {(Object.entries(bookings) as [ShownStatus, number][]).map(
              ([status, total]) => (
                <div key={status} className="border-b border-line py-3">
                  <div className="flex justify-between gap-6 text-sm">
                    <dt>{bookingStatuses[status]}</dt>
                    <dd className="tabular-nums">{total}</dd>
                  </div>
                  <div aria-hidden="true" className="mt-2 h-1.5 bg-accent-soft">
                    <div
                      className="h-full rounded-r-[4px] bg-ink"
                      style={{ width: allBookings ? `${(total / allBookings) * 100}%` : 0 }}
                    />
                  </div>
                </div>
              ),
            )}
          </dl>
        </aside>
      </div>
    </>
  );
}
