import { beforeAll, expect, it } from "vitest";

import { db } from "@/db";
import { booking, organization, review } from "@/db/schema";
import { getSiteOverview } from "@/features/admin/overview";

import { addPerson } from "./helpers";

const today = "2027-03-20";
/** Noon in the Philippines. */
const noon = (day: string) => new Date(`${day}T12:00:00+08:00`);

beforeAll(async () => {
  await addPerson("client");
  await addPerson("provider", "Carpenter");
});

it("starts at zero", async () => {
  const data = await getSiteOverview(today);
  expect(data).toMatchObject({ accounts: 2, providers: 1, stuckTotal: 0, lateJobs: 0, latest: [] });
  expect(data.bookedByWeek).toHaveLength(8);
});

it("counts what happened, and what is stuck", async () => {
  const add = (
    status: "requested" | "accepted" | "completed",
    createdAt: Date,
    scheduledOn: string,
    timeSlot: "morning" | "afternoon" = "morning",
  ) =>
    db
      .insert(booking)
      .values({
        clientId: "client", providerId: "provider", categoryId: 1,
        description: "Roof", barangay: "Poblacion", timeSlot,
        status, createdAt, scheduledOn,
      })
      .returning({ id: booking.id });
  await add("requested", noon("2027-03-18"), "2027-03-25"); // waiting two days
  await add("requested", noon("2027-03-19"), "2027-03-25", "afternoon"); // only one
  await add("requested", noon("2027-03-10"), "2027-03-12"); // day already passed
  await add("accepted", noon("2027-03-01"), "2027-03-12", "afternoon"); // eight days late
  await add("accepted", noon("2027-03-01"), "2027-03-13"); // seven, still fine
  // 1 AM on the 14th here is still the 13th in UTC.
  const [done] = await add("completed", new Date("2027-03-14T01:00:00+08:00"), "2027-03-15");
  await db.insert(review).values([
    { bookingId: done!.id, author: "client", rating: 2, createdAt: noon("2027-03-16") },
    { bookingId: done!.id, author: "provider", rating: 5, createdAt: noon("2027-03-16") },
  ]);
  await db.insert(organization).values({
    type: "company", name: "Store", phone: "0917", barangay: "Poblacion",
  });

  const data = await getSiteOverview(today);
  expect(data).toMatchObject({
    stuckTotal: 1,
    stuck: [{ daysWaiting: 2, providerName: "provider" }],
    lateJobs: 1,
    lowTotal: 1,
    low: [{ rating: 2, author: "client" }],
    pendingOrganizations: 1,
    bookings: { requested: 2, expired: 1, accepted: 2, completed: 1, declined: 0, cancelled: 0, no_show: 0 },
  });
  expect(data.bookedByWeek.at(-1)).toEqual({ from: "2027-03-14", to: "2027-03-20", total: 3 });
  expect(data.bookedByWeek.map((week) => week.total)).toEqual([0, 0, 0, 0, 0, 2, 1, 3]);
});
