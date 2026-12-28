import Form from "next/form";
import Link from "next/link";

import { Eyebrow } from "@/components/site/Eyebrow";
import { HomeScene } from "@/features/accounts/components/OnboardingScene";
import { getT } from "@/lib/i18n/server";
import { routes } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { buttonStyles } from "@/styles/button-styles";

import type { ClientWork } from "../client-dashboard";
import { formatRating, plural } from "../format";
import { BookingRows } from "./ClientBookings";
import { Empty, formatFullDay, Stats, TextLink } from "./DashboardParts";
import { ReviewList } from "./ReviewList";
import { WeekAhead } from "./WeekAhead";

/** The client's home: who is coming, who hasn't answered, and who to ask next. */
export async function ClientDashboard({
  name,
  work,
  today,
}: {
  name: string;
  work: ClientWork;
  /** Philippine date, as "2027-01-15". */
  today: string;
}) {
  const t = await getT();
  const waiting = work.bookings.filter((item) => item.status === "requested");
  const accepted = work.bookings.filter((item) => item.status === "accepted");
  const coming = accepted.filter((item) => item.scheduledOn >= today);
  const toFinish = accepted.filter((item) => item.scheduledOn < today);
  const done = work.bookings.filter((item) => item.status === "completed");
  const toReview = done
    .filter((item) => item.providerId && !item.ratingGiven)
    .slice(-5)
    .reverse();
  // Still ahead, so there is time to ask someone else.
  const lost = work.bookings.filter(
    (item) =>
      (item.status === "declined" || item.cancelledByProvider) &&
      item.scheduledOn >= today,
  );
  const next = coming[0];
  const hasJobs = accepted.length > 0;

  return (
    <>
      <section className="grid border border-line lg:grid-cols-12">
        <div className="flex min-w-0 flex-col p-6 sm:p-10 lg:col-span-7">
          <Eyebrow>{formatFullDay(today, t)}</Eyebrow>
          <h1 className="display mt-6 text-[clamp(2.25rem,5vw,3.5rem)] break-words">
            {next?.scheduledOn === today
              ? t("Your help comes today")
              : toFinish.length > 0
                ? t(toFinish.length === 1 ? "{n} job to mark as done" : "{n} jobs to mark as done", {
                    n: toFinish.length,
                  })
                : t("Hello, {name}", { name })}
          </h1>
          <p className="mt-4 mb-8 max-w-md leading-relaxed break-words text-ink-muted">
            {next
              ? t("Next: {work} with {name}, {day}.", {
                  work: t(next.category),
                  name: next.providerName ?? t("a former member"),
                  day: next.scheduledOn === today ? t("today") : formatFullDay(next.scheduledOn, t),
                })
              : waiting.length > 0
                ? t(
                    waiting.length === 1
                      ? "{n} request waiting for an answer."
                      : "{n} requests waiting for an answer.",
                    { n: waiting.length },
                  )
                : t("You have nobody booked right now.")}
          </p>
          <Form
            action={routes.providers}
            role="search"
            className="mt-auto border-t border-line pt-6"
          >
            <label htmlFor="help" className="text-sm">
              {t("What do you need help with?")}
            </label>
            <div className="mt-3 flex gap-3">
              <input
                id="help"
                name="q"
                type="search"
                maxLength={100}
                placeholder={t("e.g. plumber")}
                className="h-11 min-w-0 flex-1 border border-line bg-surface px-3.5 text-sm outline-none placeholder:text-ink-subtle focus-visible:border-accent focus-visible:ring-3 focus-visible:ring-accent/20"
              />
              <button type="submit" className={buttonStyles()}>
                {t("Search")}
              </button>
            </div>
          </Form>
        </div>
        {/* Their own house: it leaks until someone is booked to fix it. */}
        <div
          className={cn(
            "relative h-72 overflow-hidden border-t border-line sm:h-80 lg:col-span-5 lg:h-auto lg:min-h-96 lg:border-t-0 lg:border-l",
            // On a phone it would push the accepted bookings off the screen.
            hasJobs && "max-sm:hidden",
          )}
        >
          <HomeScene
            state={
              accepted.length > 0
                ? "booked"
                : waiting.length > 0
                  ? "waiting"
                  : "calm"
            }
          />
        </div>
      </section>

      {hasJobs ? (
        <div className="mt-10 mb-16 grid gap-14 sm:mt-14">
          {toFinish.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Is the work done?")}</h2>
              <BookingRows bookings={toFinish} today={today} />
            </section>
          ) : null}
          {coming.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Coming up")}</h2>
              <BookingRows bookings={coming} today={today} />
            </section>
          ) : null}
        </div>
      ) : null}

      {/* Shares the box above for its top line, unless bookings sit between. */}
      <div className={cn(hasJobs && "border-t border-line")}>
        <Stats
          items={[
            [t("Coming up"), coming.length, t("Accepted bookings")],
            [t("Waiting"), waiting.length, t("Not answered yet")],
            [t("Jobs done"), done.length, t("Marked as completed")],
            [
              t("Your rating"),
              work.rating == null ? "—" : work.rating.toFixed(1),
              work.reviewCount
                ? t("From {reviews}", { reviews: plural(work.reviewCount, "review", t) })
                : t("No reviews yet"),
            ],
          ]}
        />
      </div>

      <section className="mt-16">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-[1.75rem]">{t("Your next seven days")}</h2>
          <TextLink href={routes.bookings}>{t("All bookings")}</TextLink>
        </div>
        <WeekAhead
          today={today}
          bookings={[...coming, ...waiting].map((item) => ({
            ...item,
            detail: item.providerName ?? t("Former member"),
          }))}
        />
      </section>

      <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:gap-16">
        <div className="grid min-w-0 content-start gap-14 lg:col-span-7">
          {coming.length === 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Coming up")}</h2>
              <Empty>
                {t("When a service provider accepts, the job and their contact number show up at the top of this page.")}
              </Empty>
            </section>
          ) : null}
          <section>
            <h2 className="display text-[1.75rem]">{t("Waiting for an answer")}</h2>
            {waiting.length > 0 ? (
              <BookingRows narrow bookings={waiting} today={today} />
            ) : (
              <Empty>{t("No requests are waiting right now.")}</Empty>
            )}
          </section>
          {lost.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Declined or cancelled")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("These service providers can't come. You can ask someone else.")}
              </p>
              <BookingRows narrow bookings={lost} today={today} />
            </section>
          ) : null}
          {toReview.length > 0 ? (
            <section>
              <h2 className="display text-[1.75rem]">{t("Review their work")}</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                {t("Your review helps other clients choose.")}
              </p>
              <BookingRows narrow bookings={toReview} today={today} />
            </section>
          ) : null}
        </div>

        <aside className="grid min-w-0 content-start gap-14 lg:col-span-5">
          {work.bookings.length === 0 ? (
            <section className="bg-[var(--art-wall)] p-6">
              <h2 className="display text-[1.75rem]">{t("Book your first job")}</h2>
              <ol className="my-5 border-t border-ink/15 text-sm">
                {[
                  t("Pick a service provider"),
                  t("Tell them what you need and when"),
                  t("Wait for them to accept"),
                ].map((step, i) => (
                  <li key={step} className="flex gap-4 border-b border-ink/15 py-3">
                    <span aria-hidden="true" className="font-mono text-ink-muted">
                      {i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
              <Link href={routes.providers} className={buttonStyles()}>
                {t("Find help")}
              </Link>
            </section>
          ) : null}
          <section>
            <h2 className="display text-[1.75rem]">{t("Taking work now")}</h2>
            {work.providers.length > 0 ? (
              <>
                <ul className="mt-5 mb-6 border-t border-line">
                  {work.providers.map((provider) => (
                    <li key={provider.userId} className="border-b border-line">
                      <Link
                        href={`${routes.providers}/${provider.userId}`}
                        className="group block py-4"
                      >
                        <span className="block font-serif text-lg leading-snug font-light break-words underline-offset-4 group-hover:underline">
                          {provider.headline}
                        </span>
                        <span className="mt-1.5 block text-sm break-words text-ink-muted">
                          {provider.name}, {provider.barangay} ·{" "}
                          {formatRating(provider.rating, provider.reviewCount, t) ??
                            t("No reviews yet")}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <TextLink href={routes.providers}>{t("See everyone")}</TextLink>
              </>
            ) : (
              <Empty>{t("No other service providers are taking work yet.")}</Empty>
            )}
          </section>
          <section>
            <h2 className="display text-[1.75rem]">{t("What providers said")}</h2>
            {work.reviews.length > 0 ? (
              <ReviewList reviews={work.reviews} />
            ) : (
              <Empty>{t("Service providers can review you after a job is completed.")}</Empty>
            )}
          </section>
        </aside>
      </div>
    </>
  );
}
