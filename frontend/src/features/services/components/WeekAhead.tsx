import { DAYS } from "@/features/services/types";
import { halves, slotOf } from "@/features/services/days";
import { plural } from "../format";
import { inTagalog } from "@/lib/utils";
import { getT } from "@/lib/i18n/server";
import { cn } from "@/lib/utils";

import type { ShownStatus, TimeSlot } from "../types";

type WeekBooking = {
  scheduledOn: string;
  timeSlot: TimeSlot;
  status: ShownStatus;
  category: string;
  /** Second line of a job: where it is, or who is coming. */
  detail: string;
};

const weekday = new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" });
const monthDay = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

/**
 * The next seven days of jobs and requests, laid over a service provider's
 * usual free times. Leave `availability` out for a client.
 */
export async function WeekAhead({
  today,
  availability,
  bookings,
}: {
  /** The first day shown, as "2027-01-15". */
  today: string;
  /** Usual free times; empty while they aren't taking work. */
  availability?: string[];
  bookings: WeekBooking[];
}) {
  const t = await getT();
  const free = new Set(availability);
  const days = Array.from(
    { length: 7 },
    (_, i) => new Date(Date.parse(today) + i * 86_400_000),
  );

  return (
    <>
      <ol className="grid border-t border-l border-line md:grid-cols-7">
        {days.map((date, i) => {
          const iso = date.toISOString().slice(0, 10);
          const day = DAYS[(date.getUTCDay() + 6) % 7];
          return (
            <li
              key={iso}
              className="grid grid-cols-[4.5rem_1fr_1fr] border-r border-b border-line md:grid-cols-1"
            >
              <p className="flex flex-col justify-center px-3 py-2 md:border-b md:border-line">
                <span className="label tracking-[0.08em] text-ink-muted">
                  {i === 0 ? t("Today") : inTagalog(weekday.format(date), t)}
                </span>
                <span className={cn("text-sm", i === 0 && "font-medium")}>
                  {inTagalog(monthDay.format(date), t)}
                </span>
              </p>
              {halves.map(({ key, label }) => {
                const here = bookings.filter(
                  (item) =>
                    item.scheduledOn === iso &&
                    (item.timeSlot === "all_day" ||
                      item.timeSlot === (key === "am" ? "morning" : "afternoon")),
                );
                const jobs = here.filter((item) => item.status === "accepted");
                return (
                  <Half
                    key={key}
                    half={key}
                    label={t(label)}
                    jobs={jobs}
                    requests={here.length - jobs.length}
                    isFree={free.has(slotOf(day, key))}
                    emptyLabel={availability ? t("Not free") : t("Nothing booked")}
                  />
                );
              })}
            </li>
          );
        })}
      </ol>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink">
        {[
          ["bg-ink", t("Job")],
          ["border border-dashed border-ink", t("Request")],
          ...(availability
            ? [
                ["bg-[var(--art-sun)]", t("Free morning")],
                ["bg-[var(--art-blue)]", t("Free afternoon")],
              ]
            : []),
        ].map(([swatch, label]) => (
          <li key={label} className="flex items-center gap-1.5">
            <span aria-hidden="true" className={cn("size-3.5", swatch)} />
            {label}
          </li>
        ))}
      </ul>
    </>
  );
}

async function Half({
  half,
  label,
  jobs,
  requests,
  isFree,
  emptyLabel,
}: {
  half: "am" | "pm";
  label: string;
  jobs: WeekBooking[];
  requests: number;
  isFree: boolean;
  /** Read out when there is nothing here. */
  emptyLabel: string;
}) {
  const t = await getT();
  const asked = plural(requests, "request", t);
  return (
    <div
      className={cn(
        "min-h-16 min-w-0 border-l border-line p-1.5 text-sm leading-snug md:h-24 md:border-l-0 md:text-xs",
        half === "am" && "md:border-b",
        isFree && (half === "am" ? "bg-[var(--art-sun)]" : "bg-[var(--art-blue)]"),
      )}
    >
      <span className="sr-only">{label}: </span>
      {jobs.length > 0 ? (
        <div className="flex h-full flex-col justify-between gap-1 overflow-hidden bg-ink p-2 text-btn-ink">
          <span className="line-clamp-2 break-words">
            {jobs.length === 1 ? t(jobs[0].category) : plural(jobs.length, "job", t)}
          </span>
          {requests > 0 ? (
            <span className="truncate">+ {asked}</span>
          ) : jobs.length === 1 ? (
            <span className="truncate opacity-75">{jobs[0].detail}</span>
          ) : null}
        </div>
      ) : requests > 0 ? (
        <div className="h-full border border-dashed border-ink bg-surface p-2">{asked}</div>
      ) : (
        <span className="sr-only">{isFree ? t("Free") : emptyLabel}</span>
      )}
    </div>
  );
}
