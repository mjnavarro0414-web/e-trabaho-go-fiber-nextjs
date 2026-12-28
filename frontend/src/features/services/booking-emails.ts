import "server-only";

import { eq } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { after } from "next/server";

import { db } from "@/db";
import { booking, category, post, profile, servicePost, user } from "@/db/schema";
import { formatDay, isClosed, manilaToday } from "@/features/jobs/dates";
import { english, type T } from "@/lib/i18n/translate";
import { noticeEmail, sendEmail } from "@/lib/authentication/email";
import { routes } from "@/lib/routes";

import { timeSlots } from "./format";
import { DAYS_TO_ANSWER_NO_SHOW } from "./validation";

export type BookingEvent =
  | "requested"
  | "accepted"
  | "declined"
  | "cancelledByClient"
  | "cancelledByProvider"
  | "finishedByClient"
  | "finishedByProvider"
  | "noShowReported"
  | "noShowDenied";

type Details = {
  clientName: string;
  providerName: string;
  category: string;
  /** "January 15, 2027, morning". */
  when: string;
  barangay: string;
  /** Where the client's own post stands, when the booking came from one. */
  need: "filled" | "open" | null;
};

type Message = {
  /** Who gets it: always the side that didn't do it. */
  to: "client" | "provider";
  heading: string;
  body: string;
  action: string;
  path: string;
};

/** What each change says. Never includes a phone number or exact address. */
export function bookingMessage(event: BookingEvent, about: Details, t: T): Message {
  const { clientName, providerName, when, barangay } = about;
  const work = `${t(about.category)}, ${when}`;
  switch (event) {
    case "requested":
      return {
        to: "provider",
        heading: t("{name} wants to book you", { name: clientName }),
        body: t("{work}, in {barangay}. Accept or decline it on your dashboard.", { work, barangay }),
        action: t("Answer the request"),
        path: routes.dashboard,
      };
    case "accepted":
      return {
        to: "client",
        heading: t("{name} accepted your booking", { name: providerName }),
        body: [
          t("{work}. Their contact number is now on your bookings page.", { work }),
          about.need === "filled" &&
            t("Your post is off the job board; you can put it back if you need more people."),
        ]
          .filter(Boolean)
          .join(" "),
        action: t("See your booking"),
        path: routes.bookings,
      };
    case "declined":
      return {
        to: "client",
        heading: t("{name} can't take your booking", { name: providerName }),
        body: t("{work}. You can ask someone else.", { work }),
        action: t("Find someone else"),
        path: routes.providers,
      };
    case "cancelledByClient":
      return {
        to: "provider",
        heading: t("{name} cancelled a booking", { name: clientName }),
        body: t("{work}, in {barangay}. You don't need to do anything.", { work, barangay }),
        action: t("Open your dashboard"),
        path: routes.dashboard,
      };
    case "cancelledByProvider":
      return {
        to: "client",
        heading: t("{name} cancelled your booking", { name: providerName }),
        body: `${work}. ${
          about.need === "open"
            ? t("Your post is on the job board, so others can offer to help.")
            : t("If you still need help, you can ask someone else.")
        }`,
        action: t("Find someone else"),
        path: routes.providers,
      };
    case "finishedByClient":
      return {
        to: "provider",
        heading: t("{name} marked your job as done", { name: clientName }),
        body: t("{work}. You can now review them.", { work }),
        action: t("Leave a review"),
        path: routes.dashboard,
      };
    case "finishedByProvider":
      return {
        to: "client",
        heading: t("{name} marked your booking as done", { name: providerName }),
        body: t("{work}. You can now review their work.", { work }),
        action: t("Leave a review"),
        path: routes.bookings,
      };
    case "noShowReported":
      return {
        to: "provider",
        heading: t("{name} says you didn't come", { name: clientName }),
        body: t(
          "{work}, in {barangay}. If you did, say so on your dashboard within {n} days. Otherwise it stays on record as a no-show.",
          { work, barangay, n: DAYS_TO_ANSWER_NO_SHOW },
        ),
        action: t("Open your dashboard"),
        path: routes.dashboard,
      };
    case "noShowDenied":
      return {
        to: "client",
        heading: t("{name} says they did come", { name: providerName }),
        body: t("{work}. The booking is now marked as done, so you can review what happened.", { work }),
        action: t("Leave a review"),
        path: routes.bookings,
      };
  }
}

/** The email to the other side, or null once either account is gone. */
export async function bookingEmail(bookingId: string, event: BookingEvent) {
  const client = alias(profile, "client");
  const provider = alias(profile, "provider");
  const clientUser = alias(user, "client_user");
  const providerUser = alias(user, "provider_user");
  const [row] = await db
    .select({
      clientName: client.displayName,
      clientEmail: clientUser.email,
      providerName: provider.displayName,
      providerEmail: providerUser.email,
      category: category.name,
      scheduledOn: booking.scheduledOn,
      timeSlot: booking.timeSlot,
      barangay: booking.barangay,
      postStatus: post.status,
      postDeadline: post.deadline,
      postIntent: servicePost.intent,
    })
    .from(booking)
    .innerJoin(category, eq(category.id, booking.categoryId))
    // Inner joins: nobody to write to once either account is gone.
    .innerJoin(client, eq(client.userId, booking.clientId))
    .innerJoin(clientUser, eq(clientUser.id, booking.clientId))
    .innerJoin(provider, eq(provider.userId, booking.providerId))
    .innerJoin(providerUser, eq(providerUser.id, booking.providerId))
    .leftJoin(post, eq(post.id, booking.postId))
    .leftJoin(servicePost, eq(servicePost.postId, booking.postId))
    .where(eq(booking.id, bookingId))
    .limit(1);
  if (!row) return null;

  const isOver =
    row.postDeadline !== null && isClosed(row.postDeadline, manilaToday());
  const need =
    row.postIntent === "need" &&
    !isOver &&
    (row.postStatus === "filled" || row.postStatus === "open")
      ? row.postStatus
      : null;
  const write = (t: T) =>
    bookingMessage(
      event,
      {
        ...row,
        need,
        when: `${formatDay(row.scheduledOn, t)}, ${t(timeSlots[row.timeSlot]).toLowerCase()}`,
      },
      t,
    );
  const { to, path } = write(english);
  return noticeEmail({
    to: to === "client" ? row.clientEmail : row.providerEmail,
    path,
    write,
  });
}

/**
 * Emails the other side about a change, after the response is sent. A failed
 * email is logged and never undoes the change itself.
 */
export function emailAboutBooking(bookingId: string, event: BookingEvent) {
  after(async () => {
    try {
      const email = await bookingEmail(bookingId, event);
      if (email) await sendEmail(email);
    } catch (error) {
      console.error("[email] booking notice failed", error);
    }
  });
}
