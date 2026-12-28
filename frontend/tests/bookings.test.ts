import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import {
  answerRequestAction,
  cancelBookingAction,
  denyNoShowAction,
  finishBookingAction,
  reportNoShowAction,
  requestBookingAction,
  reviewBookingAction,
} from "@/actions/bookings";
import { db } from "@/db";
import { booking, serviceProvider } from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { getClientBookings } from "@/features/services/client-bookings";
import { addDays } from "@/features/services/format";
import { getProviderWork } from "@/features/services/provider-dashboard";
import { getReviewsAs } from "@/features/services/reviews";

import { addPerson, signInAs, submit, takeEmails } from "./helpers";

beforeAll(async () => {
  await addPerson("client");
  await addPerson("other");
  await addPerson("provider", "Carpenter");
});
beforeEach(() => db.delete(booking).then(() => {}));
afterEach(() => vi.useRealTimers());

/** Moves the clock, at noon in the Philippines. */
const goTo = (day: string) => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(`${day}T12:00:00+08:00`));
};

const form = (changes: Record<string, string> = {}) => ({
  providerId: "provider",
  categoryId: "1",
  description: "Fix the roof",
  scheduledOn: addDays(manilaToday(), 2),
  timeSlot: "morning",
  barangay: "Poblacion",
  address: "12 Secret Street",
  priceAmount: "₱1,200",
  priceUnit: "day",
  ...changes,
});
async function request(changes?: Record<string, string>) {
  signInAs("client");
  const result = await submit(requestBookingAction, form(changes));
  const [row] = await db.select().from(booking);
  return { result, id: row?.id ?? "" };
}
const answer = (bookingId: string, value: string) =>
  submit(answerRequestAction, { bookingId, answer: value });
const statusOf = async (id: string) =>
  (await db.select().from(booking).where(eq(booking.id, id)))[0]?.status;

describe("booking from request to reviews", () => {
  it("goes all the way, telling the other side at each step", async () => {
    const { result, id } = await request();
    expect(result.url).toBe("/bookings?sent=1");
    let [email] = await takeEmails();
    expect(email).toMatchObject({
      to: "provider@example.test",
      subject: "client wants to book you",
    });
    expect(email?.text).not.toContain("Secret Street");
    expect((await getClientBookings("client", manilaToday()))[0]?.providerPhone).toBeNull();

    const clientPhone = async () =>
      (await getProviderWork("provider", manilaToday())).bookings[0]?.clientPhone;
    expect(await clientPhone()).toBeNull();

    signInAs("provider");
    expect((await answer(id, "accepted")).status).toBe("success");
    expect(await clientPhone()).toBe("09170000000");
    [email] = await takeEmails();
    expect(email).toMatchObject({
      to: "client@example.test",
      subject: "provider accepted your booking",
    });
    expect(email?.text).not.toContain("0917");
    expect((await getClientBookings("client", manilaToday()))[0]?.providerPhone).toBe("09170000000");

    goTo(addDays(manilaToday(), 2));
    signInAs("client");
    expect((await submit(finishBookingAction, { bookingId: id })).status).toBe("success");
    expect((await takeEmails())[0]?.to).toBe("provider@example.test");

    const review = { bookingId: id, rating: "4", comment: "Good work" };
    expect((await submit(reviewBookingAction, review)).status).toBe("success");
    expect((await submit(reviewBookingAction, review)).status).toBe("error");
    signInAs("provider");
    expect((await submit(reviewBookingAction, { ...review, rating: "5" })).status).toBe("success");
    signInAs("other");
    expect((await submit(reviewBookingAction, review)).status).toBe("error");

    expect(await getReviewsAs("provider", "provider")).toMatchObject({ average: 4, total: 1 });
    expect(await getReviewsAs("client", "client")).toMatchObject({ average: 5, total: 1 });
    expect(await getProviderWork("provider", manilaToday())).toMatchObject({
      completed: 1,
      toReview: [],
    });
  });
});

describe("requesting", () => {
  it("refuses a second request for the same time, yourself, and past days", async () => {
    await request();
    expect((await request()).result.status).toBe("error");
    expect((await request({ scheduledOn: addDays(manilaToday(), -1) })).result.fieldErrors).toHaveProperty("scheduledOn");
    signInAs("provider");
    expect((await submit(requestBookingAction, form())).message).toMatch(/yourself/);
    expect(await db.$count(booking)).toBe(1);
  });

  it("refuses a provider who isn't taking work or is suspended", async () => {
    for (const off of [{ isAvailable: false }, { suspendedAt: new Date() }]) {
      await db.update(serviceProvider).set(off);
      expect((await request()).result.status).toBe("error");
      await db.update(serviceProvider).set({ isAvailable: true, suspendedAt: null });
    }
    expect(await db.$count(booking)).toBe(0);
  });
});

describe("answering and cancelling", () => {
  it("only lets the provider answer, and only once", async () => {
    const { id } = await request();
    for (const person of ["client", "other"]) {
      signInAs(person);
      expect((await answer(id, "accepted")).status).toBe("error");
    }
    await takeEmails();
    signInAs("provider");
    expect((await answer(id, "declined")).status).toBe("success");
    expect((await answer(id, "accepted")).status).toBe("error");
    expect(await statusOf(id)).toBe("declined");
    expect(await takeEmails()).toHaveLength(1);
  });

  it("hides the client's number again once they cancel an accepted job", async () => {
    const { id } = await request();
    signInAs("provider");
    await answer(id, "accepted");
    signInAs("client");
    await submit(cancelBookingAction, { bookingId: id });
    const { bookings } = await getProviderWork("provider", manilaToday());
    expect(bookings).toMatchObject([{ status: "cancelled", clientPhone: null }]);
  });

  it("won't accept after the client cancels, or after the day has passed", async () => {
    const cancelled = await request();
    signInAs("other");
    expect((await submit(cancelBookingAction, { bookingId: cancelled.id })).status).toBe("error");
    signInAs("client");
    expect((await submit(cancelBookingAction, { bookingId: cancelled.id })).status).toBe("success");
    signInAs("provider");
    expect((await answer(cancelled.id, "accepted")).status).toBe("error");

    await db.delete(booking);
    const late = await request();
    goTo(addDays(manilaToday(), 3));
    signInAs("provider");
    expect((await answer(late.id, "accepted")).status).toBe("error");
  });
});

describe("cancelling an accepted job", () => {
  const cancel = (bookingId: string) => submit(cancelBookingAction, { bookingId });
  async function accepted() {
    const { id } = await request();
    signInAs("provider");
    await answer(id, "accepted");
    await takeEmails();
    return id;
  }

  it("lets the provider cancel, telling the client", async () => {
    const id = await accepted();
    signInAs("other");
    expect((await cancel(id)).status).toBe("error");
    signInAs("provider");
    expect((await cancel(id)).status).toBe("success");
    expect(await takeEmails()).toMatchObject([
      { to: "client@example.test", subject: "provider cancelled your booking" },
    ]);
    expect(await getClientBookings("client", manilaToday())).toMatchObject([
      { status: "cancelled", cancelledByProvider: true, providerPhone: null },
    ]);
    // Their own cancellation isn't news to them.
    expect((await getProviderWork("provider", manilaToday())).bookings).toEqual([]);
  });

  it("lets the client cancel only until the day before", async () => {
    let id = await accepted();
    const day = form().scheduledOn;
    goTo(addDays(day, -1));
    signInAs("client");
    expect((await cancel(id)).status).toBe("success");
    expect((await takeEmails())[0]?.to).toBe("provider@example.test");
    expect((await getClientBookings("client", manilaToday()))[0]?.cancelledByProvider).toBe(false);

    await db.delete(booking);
    vi.useRealTimers();
    id = await accepted();
    for (const later of [0, 1]) {
      goTo(addDays(day, later));
      signInAs("client");
      expect((await cancel(id)).status).toBe("error");
    }
    expect(await statusOf(id)).toBe("accepted");
    signInAs("provider");
    expect((await cancel(id)).status).toBe("success");
  });

  it("can't cancel finished work, or a request the provider should decline", async () => {
    const { id } = await request();
    signInAs("provider");
    expect((await cancel(id)).status).toBe("error");
    await answer(id, "accepted");
    goTo(form().scheduledOn);
    signInAs("client");
    await submit(finishBookingAction, { bookingId: id });
    for (const person of ["client", "provider"]) {
      signInAs(person);
      expect((await cancel(id)).status).toBe("error");
    }
    expect(await statusOf(id)).toBe("completed");
  });

});

describe("requests nobody answered", () => {
  it("expire once their day has passed", async () => {
    const { id } = await request();
    const day = form().scheduledOn;
    const shown = async () => (await getClientBookings("client", manilaToday()))[0]?.status;
    const waiting = async () =>
      (await getProviderWork("provider", manilaToday())).bookings.length;
    goTo(day);
    expect(await shown()).toBe("requested");
    expect(await waiting()).toBe(1);

    goTo(addDays(day, 1));
    expect(await shown()).toBe("expired");
    expect(await waiting()).toBe(0);
    signInAs("client");
    expect((await submit(cancelBookingAction, { bookingId: id })).status).toBe("error");
    signInAs("provider");
    expect((await answer(id, "declined")).status).toBe("error");
  });
});

describe("no-shows", () => {
  const report = (bookingId: string) => submit(reportNoShowAction, { bookingId });
  const deny = (bookingId: string) => submit(denyNoShowAction, { bookingId });
  async function reported() {
    const { id } = await request();
    const day = form().scheduledOn;
    signInAs("provider");
    await answer(id, "accepted");
    goTo(addDays(day, 1));
    await takeEmails();
    signInAs("client");
    expect((await report(id)).status).toBe("success");
    return { id, day };
  }

  it("can be reported only by the client, from the day after an accepted job", async () => {
    const { id } = await request();
    const day = form().scheduledOn;
    goTo(addDays(day, 1));
    signInAs("client");
    expect((await report(id)).status).toBe("error"); // never accepted
    goTo(addDays(day, -1));
    signInAs("provider");
    await answer(id, "accepted");
    goTo(day);
    signInAs("client");
    expect((await report(id)).status).toBe("error");
    goTo(addDays(day, 1));
    for (const person of ["other", "provider"]) {
      signInAs(person);
      expect((await report(id)).status).toBe("error");
    }
    await takeEmails();
    signInAs("client");
    expect((await report(id)).status).toBe("success");
    expect(await takeEmails()).toMatchObject([
      { to: "provider@example.test", subject: "client says you didn't come" },
    ]);
    expect(await statusOf(id)).toBe("no_show");
  });

  it("becomes a finished job, open to reviews, when the provider says they came", async () => {
    const { id, day } = await reported();
    await takeEmails();
    const review = { bookingId: id, rating: "1", comment: "Never came" };
    expect((await submit(reviewBookingAction, review)).status).toBe("error");
    expect((await deny(id)).status).toBe("error");
    signInAs("provider");
    goTo(addDays(day, 8)); // the seventh day after the report
    expect((await getProviderWork("provider", manilaToday())).bookings).toMatchObject([
      { status: "no_show", clientPhone: null },
    ]);
    expect((await deny(id)).status).toBe("success");
    expect((await takeEmails())[0]).toMatchObject({
      to: "client@example.test",
      subject: "provider says they did come",
    });
    expect(await statusOf(id)).toBe("completed");
    signInAs("client");
    expect((await submit(reviewBookingAction, review)).status).toBe("success");
  });

  it("stays on record after seven days without an answer", async () => {
    const { id, day } = await reported();
    goTo(addDays(day, 9));
    signInAs("provider");
    expect((await deny(id)).status).toBe("error");
    expect((await submit(finishBookingAction, { bookingId: id })).status).toBe("error");
    expect((await getProviderWork("provider", manilaToday())).bookings).toEqual([]);
    expect(await statusOf(id)).toBe("no_show");
  });
});

describe("marking work done", () => {
  it("waits for the day, and gives the client seven days before the provider can", async () => {
    const { id } = await request();
    const day = form().scheduledOn;
    signInAs("provider");
    await answer(id, "accepted");
    const finish = () => submit(finishBookingAction, { bookingId: id });

    signInAs("client");
    expect((await finish()).status).toBe("error");
    signInAs("provider");
    goTo(addDays(day, 7));
    expect((await finish()).status).toBe("error");
    goTo(addDays(day, 8));
    await takeEmails();
    expect((await finish()).status).toBe("success");
    expect((await takeEmails())[0]?.to).toBe("client@example.test");
  });
});
