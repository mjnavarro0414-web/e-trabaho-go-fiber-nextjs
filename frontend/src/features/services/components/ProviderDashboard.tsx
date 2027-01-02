import { CalendarDays, CircleAlert, Ellipsis, MapPin, Phone, Search, UserPen } from "lucide-react";
import Link from "next/link";

import { Eyebrow } from "@/components/site/Eyebrow";
import { Notice } from "@/components/ui/Notice";
import { WorkScene } from "@/features/accounts/components/OnboardingScene";
import { formatDay, manilaDay } from "@/features/jobs/dates";
import { ReportLink } from "@/features/safety/components/ReportLink";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

import { addDays, formatPrice, formatRating, plural, timeSlots } from "../format";
import type { ProviderBooking, ProviderWork } from "../provider-dashboard";
import { DAYS_TO_ANSWER_NO_SHOW, providerFinishDay } from "../validation";
import { CancelBooking, DenyNoShow, FinishBooking, MessageAboutBooking } from "./BookingSteps";
import { Empty, formatFullDay, Stats, TextLink } from "./DashboardParts";
import { RequestAnswer } from "./RequestAnswer";
import { ReviewForm } from "./ReviewForm";
import { ReviewList } from "./ReviewList";
import { TakingWorkSwitch } from "./TakingWorkSwitch";
import { WeekAhead } from "./WeekAhead";

type Provider = {
  headline: string;
  bio: string | null;
  yearsExperience: number | null;
  isAvailable: boolean;
  availability: string[];
  suspendedAt: Date | null;
};

/**
 * The service provider's home. What needs an answer comes first, then the jobs
 * they have, then everything else. Kept short, so a phone doesn't scroll far.
 */
export async function ProviderDashboard({
  name,
  provider,
  work,
  today,
}: {
  name: string;
  provider: Provider;
  work: ProviderWork;
  /** Philippine date, as "2027-01-15". */
  today: string;
}) {
  const t = await getT();
  const requests = work.bookings.filter((item) => item.status === "requested");
  const jobs = work.bookings.filter((item) => item.status === "accepted");
  const cancelled = work.bookings.filter((item) => item.status === "cancelled");
  const noShows = work.bookings.filter((item) => item.status === "no_show");
  const coming = jobs.filter((item) => item.scheduledOn >= today);
  const isOpen = provider.isAvailable && !provider.suspendedAt;
  const freeTimes = isOpen ? provider.availability : [];
  const next = coming[0];

  const missing = [
    !work.hasKinds && t("Pick your kinds of work, so searches find you"),
    provider.availability.length === 0 && t("Add your usual free times"),
    !provider.bio && t("Describe your work"),
    provider.yearsExperience == null && t("Add your years of experience"),
  ].filter((item) => item !== false);

  const needsAttention = requests.length > 0 || noShows.length > 0 || missing.length > 0;

  return (
    <>
      {provider.suspendedAt ? (
        <div className="mb-8">
          <Notice tone="error">
            {t("An admin has suspended your service profile. You and your offers are hidden from clients.")}
          </Notice>
        </div>
      ) : null}

      <section className="grid border border-line lg:grid-cols-12">
        <div className="flex flex-col p-6 sm:p-10 lg:col-span-7">
          <Eyebrow>{formatFullDay(today, t)}</Eyebrow>
          <h1 className="display mt-6 text-[clamp(2.25rem,5vw,3.5rem)] break-words">
            {requests.length > 0
              ? t(requests.length === 1 ? "{n} request to answer" : "{n} requests to answer", {
                  n: requests.length,
                })
              : next?.scheduledOn === today
                ? t("You have a job today")
                : t("Hello, {name}", { name })}
          </h1>
          <p className="mt-4 mb-8 max-w-md text-lg leading-relaxed">
            {next
              ? t("Next job: {work} in {barangay}, {day}.", {
                  work: t(next.category),
                  barangay: next.barangay,
                  day: next.scheduledOn === today ? t("today") : formatFullDay(next.scheduledOn, t),
                })
              : t("You have no jobs coming up.")}
          </p>
          {provider.suspendedAt ? null : (
            <div className="mt-auto flex flex-wrap items-start gap-x-6 gap-y-4 border-t border-line pt-6">
              <p className="flex min-h-11 items-center gap-2.5 text-base font-medium">
                <span
                  aria-hidden="true"
                  className={
                    isOpen
                      ? "size-3 rounded-full bg-[#3f8f4f]"
                      : "size-3 rounded-full bg-ink-subtle"
                  }
                />
                {isOpen ? t("Taking work") : t("Not taking work")}
              </p>
              <TakingWorkSwitch isAvailable={provider.isAvailable} />
            </div>
          )}
        </div>
        {/* Their own shop: a shutter opens for each free time. */}
        <div
          className={cn(
            "relative h-72 overflow-hidden border-t border-line sm:h-80 lg:col-span-5 lg:h-auto lg:min-h-96 lg:border-t-0 lg:border-l",
            // On a phone it would push what needs an answer off the screen.
            needsAttention && "max-sm:hidden",
          )}
        >
          <WorkScene
            answers={{
              name,
              organizationName: "",
              barangay: "",
              phone: "",
              headline: provider.headline,
              years: provider.yearsExperience ?? 0,
              slots: freeTimes,
            }}
          />
        </div>
      </section>

      {/* First: everything that waits on them, most urgent on top. */}
      <section className="mt-10 sm:mt-14" aria-labelledby="attention">
        <h2 id="attention" className="display flex items-center gap-3 text-[1.75rem]">
          <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-7 shrink-0" />
          {t("Needs your attention")}
        </h2>
        {needsAttention ? null : (
          <Empty>
            {t("Nothing to do right now. When a client asks to book you, it shows up here.")}
          </Empty>
        )}

        {requests.length > 0 ? (
          <div className="mt-8">
            <h3 className="display text-2xl">{t("Requests")}</h3>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">
              {t("When you accept, you and the client can see each other's contact number.")}
            </p>
            <BookingList
              bookings={requests}
              today={today}
              answers={{ jobs, suspended: provider.suspendedAt !== null }}
              empty=""
            />
          </div>
        ) : null}

        {noShows.length > 0 ? (
          <div className="mt-10">
            <h3 className="display text-2xl">{t("Did you come?")}</h3>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">
              {t("The client says you didn't come to these. If you don't answer, admins see it as a no-show.")}
            </p>
            <BookingList bookings={noShows} today={today} empty="" />
          </div>
        ) : null}

        {missing.length > 0 ? (
          <div className="mt-10 bg-[var(--art-wall)] p-6">
            <h3 className="display flex items-center gap-3 text-2xl">
              <UserPen aria-hidden="true" strokeWidth={1.75} className="size-6 shrink-0" />
              {t("Finish your profile")}
            </h3>
            <p className="mt-2 text-base leading-relaxed text-ink-muted">
              {t("Clients see these before they book you.")}
            </p>
            <ul className="my-5 border-t border-ink/15 text-base">
              {missing.map((item) => (
                <li key={item} className="border-b border-ink/15 py-3">
                  {item}
                </li>
              ))}
            </ul>
            <Link href={routes.profileProvider} className={buttonStyles()}>
              {t("Edit profile")}
            </Link>
          </div>
        ) : null}
      </section>

      {/* Then: the work they already have. */}
      <section className="mt-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[1.75rem]">{t("Accepted jobs")}</h2>
          <TextLink href={routes.pastJobs}>{t("Past jobs")}</TextLink>
        </div>
        <BookingList
          bookings={jobs}
          today={today}
          empty={t("Jobs you accept are listed here by date.")}
        />
      </section>

      <section className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display flex items-center gap-3 text-[1.75rem]">
            <CalendarDays aria-hidden="true" strokeWidth={1.75} className="size-7 shrink-0" />
            {t("Your next seven days")}
          </h2>
          <TextLink href={routes.profileProvider}>{t("Change free times")}</TextLink>
        </div>
        <WeekAhead today={today} availability={freeTimes} bookings={[...jobs, ...requests].map((item) => ({ ...item, detail: item.barangay }))} />
      </section>

      <section className="mt-16 grid justify-items-start gap-4 border border-line p-6 sm:p-8">
        <h2 className="display text-[1.75rem]">{t("Look for work")}</h2>
        <p className="text-base leading-relaxed text-ink-muted">
          {t("See who needs help on the job board.")}
        </p>
        <Link href={routes.jobs} className={cn(buttonStyles(), "gap-2")}>
          <Search aria-hidden="true" strokeWidth={1.75} className="size-5" />
          {t("Open job board")}
        </Link>
      </section>

      {/* Last: what's worth a look now and then. */}
      <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="grid content-start gap-14 lg:col-span-7">
          {work.toReview.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Review your clients")}</h2>
              <p className="mt-2 text-base leading-relaxed text-ink-muted">
                {t("Other service providers see their rating when they ask for work.")}
              </p>
              <ul className="mt-5 border-t border-line">
                {work.toReview.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-x-6 gap-y-3 border-b border-line py-5 sm:grid-cols-[8.5rem_1fr]"
                  >
                    <p className="text-base font-medium">{formatDay(item.scheduledOn, t)}</p>
                    <div className="grid min-w-0 justify-items-start gap-4">
                      <div className="min-w-0">
                        <p className="label text-ink-muted">{t(item.category)}</p>
                        <p className="mt-1.5 break-words">{item.clientName}</p>
                      </div>
                      <ReviewForm bookingId={item.id} name={item.clientName} />
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {cancelled.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Cancelled jobs")}</h2>
              <p className="mt-2 text-base leading-relaxed text-ink-muted">
                {t("The client cancelled these after you accepted.")}
              </p>
              <BookingList bookings={cancelled} today={today} empty="" />
            </section>
          ) : null}
          <section>
            <h2 className="display text-[1.75rem]">{t("Latest reviews")}</h2>
            {work.reviews.length > 0 ? (
              <ReviewList reviews={work.reviews} />
            ) : (
              <Empty>{t("Clients can review you after a job is completed.")}</Empty>
            )}
          </section>
        </div>

        <aside className="content-start lg:col-span-5">
          <h2 className="display mb-6 text-[1.75rem]">{t("Your numbers")}</h2>
          <Stats
            items={[
              [t("Coming up"), coming.length, t("Accepted jobs")],
              [t("Rating"), work.rating == null ? "—" : work.rating.toFixed(1), work.reviewCount ? t("From {reviews}", { reviews: plural(work.reviewCount, "review", t) }) : t("No reviews yet")],
              [t("Jobs done"), work.completed, t("Marked as completed")],
              [t("Your posts"), work.openOffers, t("Offers you posted on the job board")],
            ]}
          />
        </aside>
      </div>
    </>
  );
}

/** Whether two bookings fall on the same half day. */
const overlaps = (a: ProviderBooking, b: ProviderBooking) =>
  a.scheduledOn === b.scheduledOn &&
  (a.timeSlot === b.timeSlot ||
    a.timeSlot === "all_day" ||
    b.timeSlot === "all_day");

/**
 * One card per booking. Its details, then the one thing to do about it, then
 * Message. Rarer steps like cancelling sit under "More options", so they
 * aren't tapped by mistake.
 */
async function BookingList({
  bookings,
  today,
  answers,
  empty,
}: {
  bookings: ProviderBooking[];
  today: string;
  /** For requests: what decides whether each can be accepted. */
  answers?: { jobs: ProviderBooking[]; suspended: boolean };
  empty: string;
}) {
  const t = await getT();
  if (bookings.length === 0) return <Empty>{empty}</Empty>;
  return (
    <ul className="mt-5 border-t border-line">
      {bookings.map((item) => {
        const about = `${t(item.category)}, ${item.clientName ?? t("former member")}`;
        const canMessage =
          item.clientName !== null && (item.status === "requested" || item.status === "accepted");
        const canCancel = item.status === "accepted";
        return (
          <li
            key={item.id}
            className="grid gap-x-6 gap-y-3 border-b border-line py-6 sm:grid-cols-[9rem_1fr]"
          >
            <div className="text-base">
              <p className="font-medium">
                {item.scheduledOn === today ? t("Today") : formatDay(item.scheduledOn, t)}
              </p>
              <p className="text-ink-muted">{t(timeSlots[item.timeSlot])}</p>
              {item.scheduledOn < today ? (
                <p className="mt-1 font-medium text-danger">{t("Date has passed")}</p>
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="label text-ink-muted">{t(item.category)}</p>
              <p className="mt-1.5 text-lg leading-relaxed break-words">{item.description}</p>
              <p className="mt-2 flex items-start gap-2 text-base break-words">
                <MapPin aria-hidden="true" strokeWidth={1.75} className="mt-1 size-4 shrink-0 text-ink-muted" />
                <span>
                  {item.clientName ?? t("Former member")} ·{" "}
                  {/* The exact address only matters once the job is theirs. */}
                  {item.status === "accepted" && item.address ? `${item.address}, ` : ""}
                  {item.barangay}
                </span>
              </p>
              <p className="mt-2 text-base font-medium">
                {formatPrice(item.priceAmount, item.priceUnit, t) ?? t("No price agreed yet")}
              </p>
              {item.clientPhone ? (
                <a
                  href={`tel:${item.clientPhone}`}
                  aria-label={t("Call {name}, {number}", {
                    name: item.clientName ?? t("the client"),
                    number: item.clientPhone,
                  })}
                  className="mt-2 inline-flex min-h-11 items-center gap-2 text-base font-medium underline underline-offset-4"
                >
                  <Phone aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                  {item.clientPhone}
                </a>
              ) : null}
              {item.status === "requested" && item.clientName ? (
                <p className="mt-2 text-base text-ink-muted">
                  {t("Client rating:")}{" "}
                  {formatRating(item.clientRating, item.clientReviewCount, t) ??
                    t("no reviews yet")}
                </p>
              ) : null}
              {answers?.jobs.some((job) => overlaps(job, item)) ? (
                <p className="mt-3 flex items-center gap-2 text-base font-medium text-danger">
                  <CircleAlert aria-hidden="true" strokeWidth={1.75} className="size-4 shrink-0" />
                  {t("You already have a job at this time.")}
                </p>
              ) : null}

              {/* The main step for this card. */}
              {answers ? (
                <RequestAnswer
                  bookingId={item.id}
                  about={about}
                  canAccept={
                    !answers.suspended &&
                    item.scheduledOn >= today &&
                    item.clientName !== null
                  }
                />
              ) : null}
              {item.status === "accepted" && item.scheduledOn < today ? (
                <div className="mt-4">
                  {today >= providerFinishDay(item.scheduledOn) ? (
                    <FinishBooking bookingId={item.id} about={about} />
                  ) : (
                    <p className="text-base text-ink-muted">
                      {t("Waiting for the client to mark this as done. You can do it from {day}.", {
                        day: formatDay(providerFinishDay(item.scheduledOn), t),
                      })}
                    </p>
                  )}
                </div>
              ) : null}
              {item.status === "no_show" ? (
                <div className="mt-4 grid justify-items-start gap-3">
                  <p className="text-base font-medium">
                    {t("You can answer until {day}.", {
                      day: formatDay(addDays(manilaDay(item.updatedAt), DAYS_TO_ANSWER_NO_SHOW), t),
                    })}
                  </p>
                  <DenyNoShow bookingId={item.id} about={about} />
                </div>
              ) : null}

              {canMessage || canCancel || item.clientName ? (
                <div className="mt-4 flex flex-wrap items-start gap-x-6 gap-y-3">
                  {canMessage ? (
                    <MessageAboutBooking bookingId={item.id} about={`${t(item.category)}, ${item.clientName}`} />
                  ) : null}
                  {canCancel || item.clientName ? (
                    <details className="group">
                      <summary className="inline-flex min-h-9 cursor-pointer list-none items-center gap-2 text-sm text-ink-muted hover:text-ink [&::-webkit-details-marker]:hidden">
                        <Ellipsis aria-hidden="true" strokeWidth={1.75} className="size-4" />
                        {t("More options")}
                      </summary>
                      <div className="mt-3 grid justify-items-start gap-3 border-l-2 border-line pl-4">
                        {canCancel ? (
                          <CancelBooking
                            bookingId={item.id}
                            about={about}
                            question={
                              item.clientName
                                ? t("Cancel this job? We'll email the client. You can't undo this.")
                                : undefined
                            }
                          />
                        ) : null}
                        {item.clientName ? (
                          <ReportLink from="booking" id={item.id} name={item.clientName} />
                        ) : null}
                      </div>
                    </details>
                  ) : null}
                </div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
