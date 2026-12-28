import Link from "next/link";

import { formatDay } from "@/features/jobs/dates";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { buttonStyles } from "@/styles/button-styles";
import { cn } from "@/lib/utils";

import { ReportLink } from "@/features/safety/components/ReportLink";

import type { ClientBooking } from "../client-bookings";
import { bookingStatuses, formatPrice, timeSlots } from "../format";
import { CancelBooking, FinishBooking, MessageAboutBooking, ReportNoShow } from "./BookingSteps";
import { ReviewForm } from "./ReviewForm";

const isOpen = (item: ClientBooking) =>
  item.status === "requested" || item.status === "accepted";

/** Everything a client has booked: what's still going on, then the rest. */
export async function ClientBookings({
  bookings,
  today,
}: {
  bookings: ClientBooking[];
  today: string;
}) {
  const t = await getT();
  if (bookings.length === 0)
    return (
      <div className="border border-dashed border-line px-6 py-10">
        <p className="max-w-md leading-relaxed text-ink-muted">
          {t("You haven't booked anyone yet. Find someone, tell them what you need, and their answer shows up here.")}
        </p>
        <Link href={routes.providers} className={buttonStyles({ className: "mt-6" })}>
          {t("Find a service provider")}
        </Link>
      </div>
    );

  // Loaded latest first; open bookings read better soonest first.
  const open = bookings.filter(isOpen).reverse();
  const closed = bookings.filter((item) => !isOpen(item));
  return (
    <div className="grid gap-14">
      {open.length > 0 ? (
        <Section title={t("Current")} bookings={open} today={today} />
      ) : null}
      {closed.length > 0 ? (
        <Section title={t("Earlier")} bookings={closed} today={today} />
      ) : null}
    </div>
  );
}

function Section({
  title,
  bookings,
  today,
}: {
  title: string;
  bookings: ClientBooking[];
  today: string;
}) {
  return (
    <section>
      <h2 className="display text-[1.75rem]">{title}</h2>
      <BookingRows bookings={bookings} today={today} />
    </section>
  );
}

/** One row per booking, with what the client can do about it. */
export async function BookingRows({
  bookings,
  today,
  narrow = false,
}: {
  bookings: ClientBooking[];
  today: string;
  /** Keeps the status and buttons under the details, for a tighter column. */
  narrow?: boolean;
}) {
  const t = await getT();
  return (
    <ul className="mt-5 border-t border-line">
      {bookings.map((item) => {
        const name = item.providerName ?? t("Former member");
        const passed = isOpen(item) && item.scheduledOn < today;
        return (
          <li
            key={item.id}
            className={cn(
              "grid gap-x-8 gap-y-4 border-b border-line py-6 sm:grid-cols-[8.5rem_1fr]",
              !narrow && "lg:grid-cols-[8.5rem_1fr_14rem]",
            )}
          >
            <div className="text-sm">
              <p className="font-medium">
                {item.scheduledOn === today ? t("Today") : formatDay(item.scheduledOn, t)}
              </p>
              <p className="text-ink-muted">{t(timeSlots[item.timeSlot])}</p>
              {passed ? <p className="mt-1 text-danger">{t("Date has passed")}</p> : null}
            </div>
            <div className="min-w-0">
              <p className="label text-ink-muted">{t(item.category)}</p>
              <p className="mt-1.5 font-medium break-words">
                {item.providerId ? (
                  <Link
                    href={`${routes.providers}/${item.providerId}`}
                    className="underline decoration-line underline-offset-4 hover:decoration-ink"
                  >
                    {name}
                  </Link>
                ) : (
                  name
                )}
              </p>
              <p className="mt-2 leading-relaxed break-words whitespace-pre-line">
                {item.description}
              </p>
              <p className="mt-2 text-sm break-words text-ink-muted">
                {item.address ? `${item.address}, ` : ""}
                {item.barangay} ·{" "}
                {formatPrice(item.priceAmount, item.priceUnit, t) ?? t("No price given")}
              </p>
            </div>
            <div className={cn(
                "grid min-w-0 content-start justify-items-start gap-4 text-sm sm:col-start-2",
                !narrow && "lg:col-start-auto",
              )}>
              <p
                className={cn(
                  "px-2 py-1 font-mono text-xs uppercase",
                  item.status === "accepted" || item.status === "completed"
                    ? "bg-[var(--art-leaf)]"
                    : item.status === "requested"
                      ? "bg-[var(--art-sun)]"
                      : "bg-accent-soft text-ink-muted",
                )}
              >
                {item.cancelledByProvider
                  ? t("Cancelled by them")
                  : t(bookingStatuses[item.status])}
              </p>
              {item.providerPhone ? (
                <p>
                  <span className="block text-ink-muted">{t("Contact number")}</span>
                  <a
                    href={`tel:${item.providerPhone}`}
                    className="font-medium underline underline-offset-4"
                  >
                    {item.providerPhone}
                  </a>
                </p>
              ) : null}
              {item.status === "accepted" && item.scheduledOn <= today ? (
                <FinishBooking bookingId={item.id} about={`${t(item.category)}, ${name}`} />
              ) : null}
              {item.ratingGiven ? (
                <p className="text-ink-muted">{t("You gave {rating} out of 5", { rating: item.ratingGiven })}</p>
              ) : item.status === "completed" && item.providerId ? (
                <ReviewForm bookingId={item.id} name={name} />
              ) : null}
              {isOpen(item) && item.providerId ? (
                <MessageAboutBooking bookingId={item.id} about={`${t(item.category)}, ${name}`} />
              ) : null}
              {/* From the day of the job, only the provider can cancel it. */}
              {item.status === "accepted" && item.scheduledOn < today ? (
                <ReportNoShow bookingId={item.id} about={`${t(item.category)}, ${name}`} />
              ) : item.status === "accepted" && item.scheduledOn === today ? (
                <p className="text-ink-muted">
                  {item.providerId ? (
                    <>{t("If plans changed, ask {name} to cancel.", { name })} </>
                  ) : null}
                  {t("If they don't come, you can report it here tomorrow.")}
                </p>
              ) : isOpen(item) ? (
                <CancelBooking bookingId={item.id} about={`${t(item.category)}, ${name}`} />
              ) : null}
              {item.providerId ? (
                <ReportLink from="booking" id={item.id} name={name} />
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
