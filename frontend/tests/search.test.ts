import { eq } from "drizzle-orm";
import { afterEach, beforeAll, expect, it, vi } from "vitest";

import { db } from "@/db";
import {
  booking,
  profile,
  review,
  serviceProvider,
  serviceProviderCategory,
} from "@/db/schema";
import { matchesPost } from "@/features/jobs/match";
import { readProviderFilters, type ProviderFilters } from "@/features/services/provider-filters";
import { findProviders, getProviderBarangays } from "@/features/services/providers";

import { addPerson } from "./helpers";

const people = ["many", "one", "bad", "new1", "new2", "new3"];
const find = async (filters?: ProviderFilters) =>
  (await findProviders("viewer", filters)).map(({ userId }) => userId);

async function rate(providerId: string, ratings: number[]) {
  const rows = await db
    .insert(booking)
    .values(ratings.map(() => ({
      clientId: "viewer", providerId, categoryId: 1, description: "Roof",
      barangay: "Poblacion", timeSlot: "morning" as const,
      scheduledOn: "2027-01-05", status: "completed" as const,
    })))
    .returning({ id: booking.id });
  await db.insert(review).values(
    rows.map(({ id }, i) => ({ bookingId: id, author: "client" as const, rating: ratings[i]! })),
  );
}

beforeAll(async () => {
  await addPerson("viewer");
  for (const id of people) await addPerson(id, `Work by ${id}`);
});
afterEach(() => vi.useRealTimers());

it("lists everyone before there are any reviews", async () => {
  expect((await find()).sort()).toEqual([...people].sort());
});

it("ranks many good reviews over one perfect one, and new people over bad reviews", async () => {
  await rate("many", [...Array(18).fill(5), 4, 4]); // 4.9
  await rate("one", [5]);
  await rate("bad", [1, 2, 1]);
  const order = await find();
  expect(order.slice(0, 2)).toEqual(["many", "one"]);
  expect(order.slice(2, 5).sort()).toEqual(["new1", "new2", "new3"]);
  expect(order.at(-1)).toBe("bad");
});

it("shuffles ties by the day, not on every visit", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const orders = new Set<string>();
  for (let day = 10; day < 25; day++) {
    vi.setSystemTime(new Date(`2027-01-${day}T12:00:00+08:00`));
    const order = (await find()).join();
    expect((await find()).join()).toBe(order);
    orders.add(order);
  }
  expect(orders.size).toBeGreaterThan(1);
});

it("filters by kind, barangay and day, alone or together", async () => {
  await db.insert(serviceProviderCategory).values([
    { userId: "one", categoryId: 3 },
    { userId: "many", categoryId: 1 },
    { userId: "many", categoryId: 3 },
  ]);
  const move = (id: string, barangay: string) =>
    db.update(profile).set({ barangay }).where(eq(profile.userId, id));
  await move("one", "Labasan");
  await move("bad", "labasan ");
  const free = (id: string, availability: string[]) =>
    db.update(serviceProvider).set({ availability }).where(eq(serviceProvider.userId, id));
  await free("many", ["mon_am", "tue_pm"]);
  await free("one", ["mon_pm"]);

  expect(await find({ kind: 3 })).toEqual(["many", "one"]);
  expect(await find({ kind: 1 })).toEqual(["many"]);
  expect(await find({ barangay: "LABASAN" })).toEqual(["one", "bad"]);
  expect(await find({ day: "mon" })).toEqual(["many", "one"]);
  expect(await find({ day: "tue" })).toEqual(["many"]);
  expect(await find({ day: "sun" })).toEqual([]);
  expect(await find({ kind: 3, day: "mon", barangay: "Labasan", query: "work" })).toEqual(["one"]);

  const barangays = await getProviderBarangays("viewer");
  expect(barangays.map((name) => name.toLowerCase())).toEqual(["labasan", "poblacion"]);
});

it("ignores filters it doesn't know", () => {
  expect(readProviderFilters({ q: " roof ", kind: "3", barangay: "Labasan", day: "mon" })).toEqual({
    query: "roof", kind: 3, barangay: "Labasan", day: "mon",
  });
  for (const params of [
    { q: "", kind: "", barangay: "", day: "" },
    { q: ["a", "b"], kind: "1 or 1", barangay: " ", day: "someday" },
    { kind: "99999999999" },
  ])
    expect(Object.values(readProviderFilters(params)).every((value) => value === undefined)).toBe(true);
});

it("understands everyday words on the job board", () => {
  const post = {
    intent: "need" as const, title: "Leaking sink", posterName: "Ana", barangay: "Labasan",
    summary: "Under the kitchen", category: "Plumbing", categorySlug: "plumbing",
  };
  const finds = (query: string, intent: "all" | "offer" = "all") =>
    matchesPost(post, { intent, query });
  for (const query of ["", "sink", "tubero", "Tubero labasan", "plumbing ana"])
    expect(finds(query), query).toBe(true);
  for (const query of ["labandera", "tubero poblacion"])
    expect(finds(query), query).toBe(false);
  expect(finds("tubero", "offer")).toBe(false);
});
