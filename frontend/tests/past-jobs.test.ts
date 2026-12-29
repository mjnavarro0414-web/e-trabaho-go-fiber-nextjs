import { beforeAll, expect, it } from "vitest";

import { db } from "@/db";
import { booking, review } from "@/db/schema";
import { getPastJobs } from "@/features/services/past-jobs";

import { addPerson } from "./helpers";

type Values = Partial<typeof booking.$inferInsert>;
const add = async (scheduledOn: string, values: Values) => {
  const [row] = await db
    .insert(booking)
    .values({
      clientId: "client", providerId: "provider", categoryId: 1,
      description: "Roof", barangay: "Poblacion", timeSlot: "morning",
      scheduledOn, ...values,
    })
    .returning({ id: booking.id });
  return row!.id;
};

beforeAll(async () => {
  await addPerson("client");
  await addPerson("provider", "Carpenter");
  await addPerson("other", "Plumber");
});

it("lists accepted jobs that are over, with both reviews", async () => {
  const acceptedAt = new Date();
  const done = await add("2027-01-05", { status: "completed", acceptedAt });
  await add("2027-01-04", { status: "cancelled", acceptedAt, cancelledBy: "client" });
  await add("2027-01-03", { status: "cancelled", acceptedAt, cancelledBy: "provider" });
  await add("2027-01-02", { status: "no_show", acceptedAt });
  await add("2027-01-01", { status: "completed", acceptedAt, clientId: null });
  // None of these are their past jobs.
  await add("2027-01-06", { status: "cancelled", cancelledBy: "client" });
  await add("2027-01-06", { status: "accepted", acceptedAt });
  await add("2027-01-06", { status: "requested", timeSlot: "afternoon" });
  await add("2027-01-06", { status: "declined" });
  await add("2027-01-06", { status: "completed", acceptedAt, providerId: "other" });
  await db.insert(review).values([
    { bookingId: done, author: "client", rating: 4, comment: "Neat" },
    { bookingId: done, author: "provider", rating: 5 },
  ]);

  const { jobs, hasMore } = await getPastJobs("provider", 1);
  expect(hasMore).toBe(false);
  expect(jobs).toMatchObject([
    { status: "completed", ratingReceived: 4, commentReceived: "Neat", ratingGiven: 5 },
    { status: "cancelled", cancelledByMe: false },
    { status: "cancelled", cancelledByMe: true },
    { status: "no_show", ratingReceived: null },
    { status: "completed", clientName: null },
  ]);
});

it("splits a long history into pages", async () => {
  await db.delete(booking);
  for (let day = 1; day <= 21; day++)
    await add(`2027-02-${String(day).padStart(2, "0")}`, { status: "completed" });
  const first = await getPastJobs("provider", 1);
  const second = await getPastJobs("provider", 2);
  expect(first).toMatchObject({ hasMore: true, jobs: { length: 20 } });
  expect(second).toMatchObject({ hasMore: false, jobs: [{ scheduledOn: "2027-02-01" }] });
});
