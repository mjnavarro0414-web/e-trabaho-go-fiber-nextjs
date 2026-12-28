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

/** The service provider's home: what needs an answer, then what's coming up. */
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
          <p className="mt-4 mb-8 max-w-md leading-relaxed text-ink-muted">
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
              <p className="flex min-h-11 items-center gap-2.5 text-sm">
                <span
                  aria-hidden="true"
                  className={
                    isOpen
                      ? "size-2 rounded-full bg-[#3f8f4f]"
                      : "size-2 rounded-full bg-ink-subtle"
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
            // On a phone it would push the waiting requests off the screen.
            requests.length > 0 && "max-sm:hidden",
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

      {requests.length > 0 ? (
        <section className="mt-10 mb-16 sm:mt-14">
          <h2 className="display text-[1.75rem]">{t("Requests")}</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            {t("When you accept, you and the client can see each other's contact number.")}
          </p>
          <BookingList
            bookings={requests}
            today={today}
            answers={{ jobs, suspended: provider.suspendedAt !== null }}
            empty=""
          />
        </section>
      ) : null}

      {/* Shares the box above for its top line, unless requests sit between. */}
      <div className={cn(requests.length > 0 && "border-t border-line")}>
        <Stats
          items={[
            [t("Coming up"), coming.length, t("Accepted jobs")],
            [t("Rating"), work.rating == null ? "—" : work.rating.toFixed(1), work.reviewCount ? t("From {reviews}", { reviews: plural(work.reviewCount, "review", t) }) : t("No reviews yet")],
            [t("Jobs done"), work.completed, t("Marked as completed")],
            [t("Open offers"), work.openOffers, t("On the job board")],
          ]}
        />
      </div>

      <section className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[1.75rem]">{t("Your next seven days")}</h2>
          <TextLink href={routes.profileProvider}>{t("Change free times")}</TextLink>
        </div>
        <WeekAhead today={today} availability={freeTimes} bookings={[...jobs, ...requests].map((item) => ({ ...item, detail: item.barangay }))} />
      </section>

      <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="grid content-start gap-14 lg:col-span-7">
          {requests.length === 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Requests")}</h2>
              <Empty>
                {t("No requests right now. When a client asks to book you, it shows up at the top of this page.")}
              </Empty>
            </section>
          ) : null}
          {noShows.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Did you come?")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("The client says you didn't come to these. If you don't answer, admins see it as a no-show.")}
              </p>
              <BookingList bookings={noShows} today={today} empty="" />
            </section>
          ) : null}
          <section>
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
          {work.toReview.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Review your clients")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("Other service providers see their rating when they ask for work.")}
              </p>
              <ul className="mt-5 border-t border-line">
                {work.toReview.map((item) => (
                  <li
                    key={item.id}
                    className="grid gap-x-6 gap-y-3 border-b border-line py-5 sm:grid-cols-[8.5rem_1fr]"
                  >
                    <p className="text-sm font-medium">{formatDay(item.scheduledOn, t)}</p>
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
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("The client cancelled these after you accepted.")}
              </p>
              <BookingList bookings={cancelled} today={today} empty="" />
            </section>
          ) : null}
        </div>

        <aside className="grid content-start gap-14 lg:col-span-5">
          {missing.length > 0 ? (
            <section className="bg-[var(--art-wall)] p-6">
              <h2 className="display text-[1.75rem]">{t("Finish your profile")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("Clients see these before they book you.")}
              </p>
              <ul className="my-5 border-t border-ink/15 text-sm">
                {missing.map((item) => (
                  <li key={item} className="border-b border-ink/15 py-3">
                    {item}
                  </li>
                ))}
              </ul>
              <Link href={routes.profileProvider} className={buttonStyles()}>
                {t("Edit profile")}
              </Link>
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
          <section>
            <h2 className="display text-[1.75rem]">{t("Look for work")}</h2>
            <p className="mt-2 mb-4 text-sm leading-relaxed text-ink-muted">
              {t("See who needs help on the job board.")}
            </p>
            <TextLink href={routes.jobs}>{t("Open job board")}</TextLink>
          </section>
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
      {bookings.map((item) => (
        <li
          key={item.id}
          className="grid gap-x-6 gap-y-3 border-b border-line py-5 sm:grid-cols-[8.5rem_1fr]"
        >
          <div className="text-sm">
            <p className="font-medium">
              {item.scheduledOn === today ? t("Today") : formatDay(item.scheduledOn, t)}
            </p>
            <p className="text-ink-muted">{t(timeSlots[item.timeSlot])}</p>
            {item.scheduledOn < today ? (
              <p className="mt-1 text-danger">{t("Date has passed")}</p>
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="label text-ink-muted">{t(item.category)}</p>
            <p className="mt-1.5 leading-relaxed break-words">{item.description}</p>
            <p className="mt-2 text-sm break-words text-ink-muted">
              {item.clientName ?? t("Former member")} ·{" "}
              {/* The exact address only matters once the job is theirs. */}
              {item.status === "accepted" && item.address ? `${item.address}, ` : ""}
              {item.barangay}
            </p>
            <p className="mt-2 text-sm">
              {formatPrice(item.priceAmount, item.priceUnit, t) ?? t("No price agreed yet")}
            </p>
            {item.clientPhone ? (
              <p className="mt-2 text-sm">
                <span className="text-ink-muted">{t("Contact number:")} </span>
                <a
                  href={`tel:${item.clientPhone}`}
                  aria-label={t("Call {name}, {number}", {
                    name: item.clientName ?? t("the client"),
                    number: item.clientPhone,
                  })}
                  className="inline-block py-2 font-medium underline underline-offset-4"
                >
                  {item.clientPhone}
                </a>
              </p>
            ) : null}
            {item.status === "requested" && item.clientName ? (
              <p className="mt-2 text-sm text-ink-muted">
                {t("Client rating:")}{" "}
                {formatRating(item.clientRating, item.clientReviewCount, t) ??
                  t("no reviews yet")}
              </p>
            ) : null}
            {item.status === "accepted" && item.scheduledOn < today ? (
              <div className="mt-4">
                {today >= providerFinishDay(item.scheduledOn) ? (
                  <FinishBooking
                    bookingId={item.id}
                    about={`${t(item.category)}, ${item.clientName ?? t("former member")}`}
                  />
                ) : (
                  <p className="text-sm text-ink-muted">
                    {t("Waiting for the client to mark this as done. You can do it from {day}.", {
                      day: formatDay(providerFinishDay(item.scheduledOn), t),
                    })}
                  </p>
                )}
              </div>
            ) : null}
            {item.clientName &&
            (item.status === "requested" || item.status === "accepted") ? (
              <div className="mt-4">
                <MessageAboutBooking
                  bookingId={item.id}
                  about={`${t(item.category)}, ${item.clientName}`}
                />
              </div>
            ) : null}
            {item.status === "no_show" ? (
              <div className="mt-4 grid justify-items-start gap-3">
                <p className="text-sm text-ink-muted">
                  {t("You can answer until {day}.", {
                    day: formatDay(addDays(manilaDay(item.updatedAt), DAYS_TO_ANSWER_NO_SHOW), t),
                  })}
                </p>
                <DenyNoShow
                  bookingId={item.id}
                  about={`${t(item.category)}, ${item.clientName ?? t("former member")}`}
                />
              </div>
            ) : null}
            {item.status === "accepted" ? (
              <div className="mt-4">
                <CancelBooking
                  bookingId={item.id}
                  about={`${t(item.category)}, ${item.clientName ?? t("former member")}`}
                  question={
                    item.clientName
                      ? t("Cancel this job? We'll email the client. You can't undo this.")
                      : undefined
                  }
                />
              </div>
            ) : null}
            {answers?.jobs.some((job) => overlaps(job, item)) ? (
              <p className="mt-3 text-sm text-danger">
                {t("You already have a job at this time.")}
              </p>
            ) : null}
            {answers ? (
              <RequestAnswer
                bookingId={item.id}
                about={`${t(item.category)}, ${item.clientName ?? t("former member")}`}
                canAccept={
                  !answers.suspended &&
                  item.scheduledOn >= today &&
                  item.clientName !== null
                }
              />
            ) : null}
            {item.clientName ? (
              <ReportLink from="booking" id={item.id} name={item.clientName} className="mt-3" />
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );
}
