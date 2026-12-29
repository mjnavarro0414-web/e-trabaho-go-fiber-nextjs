import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteAccountAction } from "@/actions/account";
import { db } from "@/db";
import {
  booking,
  conversation,
  message,
  organization,
  organizationMember,
  post,
  profile,
  report,
  review,
  serviceProvider,
  servicePost,
  session,
  user,
  verification,
} from "@/db/schema";
import {
  deleteAccount,
  REMOVED_DESCRIPTION,
  whyNotDelete,
} from "@/features/accounts/delete-account";
import { manilaToday } from "@/features/jobs/dates";
import { getClientBookings } from "@/features/services/client-bookings";
import { addDays } from "@/features/services/format";
import { getPastJobs } from "@/features/services/past-jobs";
import { getProviderWork } from "@/features/services/provider-dashboard";

import { addPerson, inEnglish, submit, takeEmails } from "./helpers";

const signIn = vi.hoisted(() => ({
  current: null as null | {
    user: { id: string; email: string; role: string };
    session: { createdAt: Date; impersonatedBy: string | null };
  },
  hasPassword: true,
  signedOut: 0,
}));
vi.mock("@/lib/authentication/session", () => ({
  getFreshSession: async () => signIn.current,
  requireSession: async () => signIn.current,
}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("@/lib/authentication/auth", async () => {
  const { APIError } = await import("better-auth/api");
  return {
    auth: {
      api: {
        listUserAccounts: async () => [
          { providerId: signIn.hasPassword ? "credential" : "google" },
        ],
        verifyPassword: async ({ body }: { body: { password: string } }) => {
          if (body.password !== "right")
            throw new APIError("BAD_REQUEST", { code: "INVALID_PASSWORD" });
        },
        signOut: async () => {
          signIn.signedOut += 1;
        },
      },
    },
  };
});

const today = manilaToday();
const book = async (values: Partial<typeof booking.$inferInsert> = {}) => {
  const [row] = await db
    .insert(booking)
    .values({
      clientId: "client",
      providerId: "provider",
      categoryId: 1,
      description: "Blue house by the church",
      address: "12 Rizal St",
      barangay: "Poblacion",
      scheduledOn: addDays(today, 3),
      timeSlot: "morning",
      ...values,
    })
    .returning();
  return row!.id;
};
const find = async (id: string) =>
  (await db.select().from(booking).where(eq(booking.id, id)))[0]!;

beforeEach(async () => {
  await db.delete(report);
  await db.delete(booking);
  await db.delete(organization);
  await db.delete(verification);
  await db.delete(user);
  await addPerson("client");
  await addPerson("provider", "Carpenter");
  await addPerson("other");
  signIn.hasPassword = true;
  signIn.signedOut = 0;
  signIn.current = {
    user: { id: "client", email: "client@example.test", role: "user" },
    session: { createdAt: new Date(), impersonatedBy: null },
  };
});

describe("deleting an account", () => {
  it("removes a client, and leaves the provider's records without them", async () => {
    const ahead = await book({ status: "accepted", acceptedAt: new Date() });
    const waiting = await book({ timeSlot: "afternoon" });
    const done = await book({ status: "completed", scheduledOn: addDays(today, -9) });
    const reportedOn = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
    const missed = await book({
      status: "no_show", scheduledOn: addDays(today, -3), updatedAt: reportedOn,
    });
    await db.insert(review).values([
      { bookingId: done, author: "client", rating: 5, comment: "Great work" },
      { bookingId: done, author: "provider", rating: 4, comment: "Ana is kind" },
    ]);
    const [thread] = await db.insert(conversation)
      .values({ clientId: "client", providerId: "provider" }).returning();
    await db.insert(message).values({
      conversationId: thread!.id, senderId: "provider", body: "Hello",
    });
    await db.insert(report).values({
      reporterId: "provider", reportedId: "client", reason: "scam",
      details: "Didn't pay", conversationId: thread!.id,
    });
    await db.insert(session).values({
      id: "s", token: "t", userId: "client", expiresAt: new Date(), updatedAt: new Date(),
    });
    await db.insert(verification).values({
      id: "v", identifier: "reset-password:x", value: "client", expiresAt: new Date(),
    });

    const emails = (await deleteAccount("client")).map(inEnglish);
    expect(emails.map(({ to, subject }) => [to, subject])).toEqual([
      ["provider@example.test", "client cancelled a booking"],
      ["provider@example.test", "client cancelled a booking"],
    ]);

    expect(await db.select().from(user).where(eq(user.id, "client"))).toEqual([]);
    expect(await db.select().from(profile).where(eq(profile.userId, "client"))).toEqual([]);
    for (const table of [conversation, message, session, verification])
      expect(await db.$count(table)).toBe(0);

    for (const id of [ahead, waiting, done, missed])
      expect(await find(id)).toMatchObject({
        clientId: null, address: null, description: REMOVED_DESCRIPTION,
      });
    expect((await find(ahead)).status).toBe("cancelled");
    expect((await find(waiting)).status).toBe("cancelled");
    expect((await find(done)).status).toBe("completed");
    // The provider's days to answer still count from the report.
    expect((await find(missed)).updatedAt).toEqual(reportedOn);

    // The review they wrote stays; what was written about them doesn't.
    const reviews = await db.select().from(review);
    expect(reviews.find(({ author }) => author === "client")).toMatchObject({
      rating: 5, comment: "Great work",
    });
    expect(reviews.find(({ author }) => author === "provider")).toMatchObject({
      rating: 4, comment: null,
    });
    expect(await db.select().from(report)).toMatchObject([
      { reportedId: null, reporterId: "provider", conversationId: null },
    ]);

    const work = await getProviderWork("provider", today);
    expect(work.rating).toBe(5);
    expect(work.bookings.map(({ status }) => status).sort()).toEqual(["cancelled", "no_show"]);
    expect((await getPastJobs("provider", 1)).jobs).toHaveLength(3);
  });

  it("removes a provider, and puts the need they were booked for back", async () => {
    const [need] = await db.insert(post).values({
      type: "service", userId: "client", categoryId: 1, title: "Roof",
      summary: "Leaks", barangay: "Poblacion", status: "filled",
    }).returning();
    await db.insert(servicePost).values({ postId: need!.id, intent: "need", priceUnit: "job" });
    const ahead = await book({ status: "accepted", acceptedAt: new Date(), postId: need!.id });
    const waiting = await book({ timeSlot: "afternoon" });
    // Another provider's booking isn't touched.
    await db.insert(serviceProvider).values({ userId: "other", headline: "Mason" });
    const theirs = await book({ providerId: "other" });

    const emails = (await deleteAccount("provider")).map(inEnglish);
    expect(emails.map(({ to, subject }) => [to, subject]).sort()).toEqual([
      ["client@example.test", "provider can't take your booking"],
      ["client@example.test", "provider cancelled your booking"],
    ]);
    expect(await find(ahead)).toMatchObject({ status: "cancelled", providerId: null });
    expect(await find(waiting)).toMatchObject({ status: "declined", providerId: null });
    expect(await find(theirs)).toMatchObject({ status: "requested", providerId: "other" });
    // The client keeps their own words and address.
    expect(await find(ahead)).toMatchObject({ address: "12 Rizal St" });
    expect((await db.select().from(post))[0]?.status).toBe("open");
    expect(await getClientBookings("client", today)).toHaveLength(3);
  });

  it("works when bookings and reports point at several things that go", async () => {
    for (const leaving of ["client", "provider"]) {
      const [own] = await db.insert(post).values({
        type: "service", userId: leaving, categoryId: 1, title: "Roof",
        summary: "Leaks", barangay: "Poblacion", status: "open",
      }).returning();
      await db.insert(servicePost).values({
        postId: own!.id, intent: leaving === "client" ? "need" : "offer", priceUnit: "job",
      });
      const [thread] = await db.insert(conversation)
        .values({ clientId: "client", providerId: "provider", postId: own!.id }).returning();
      const links = { postId: own!.id, conversationId: thread!.id };
      await book({ ...links, status: "accepted", acceptedAt: new Date() });
      await book({ ...links, status: "cancelled", cancelledBy: leaving });
      const about = { reporterId: "other", reportedId: leaving, reason: "scam" as const, details: "x" };
      await db.insert(report).values([
        { ...about, conversationId: thread!.id },
        { ...about, postId: own!.id },
        { reporterId: leaving, reportedId: "other", reason: "spam", details: "x", handledBy: leaving },
      ]);

      await deleteAccount(leaving);
      expect(await db.$count(user, eq(user.id, leaving))).toBe(0);
      for (const row of await db.select().from(booking))
        expect(row).toMatchObject({ postId: null, conversationId: null, cancelledBy: null });
      if (leaving === "client") await addPerson("client");
    }
    expect(await db.$count(report)).toBe(6);
  });

  it("removes an organization only when nobody else can act for it", async () => {
    const add = async (name: string, members: string[]) => {
      const [org] = await db.insert(organization).values({
        type: "company", name, phone: "09170000000", barangay: "Poblacion", createdBy: "client",
      }).returning();
      await db.insert(organizationMember).values(
        members.map((userId) => ({ organizationId: org!.id, userId, role: "owner" as const })),
      );
    };
    await add("Alone", ["client"]);
    await add("Shared", ["client", "other"]);
    await add("Theirs", ["other"]);
    await deleteAccount("client");
    expect((await db.select().from(organization)).map(({ name }) => name).sort())
      .toEqual(["Shared", "Theirs"]);
  });

  it("isn't open to people who run the site or are suspended", async () => {
    expect(await whyNotDelete({ id: "client", role: "user" })).toBeNull();
    expect(await whyNotDelete({ id: "client", role: null })).toBeNull();
    expect(await whyNotDelete({ id: "client", role: "admin" })).toBe("staff");
    expect(await whyNotDelete({ id: "client", role: "owner" })).toBe("staff");
    expect(await whyNotDelete({ id: "provider" })).toBeNull();
    await db.update(serviceProvider).set({ suspendedAt: new Date() });
    expect(await whyNotDelete({ id: "provider" })).toBe("suspended");
  });
});

describe("the delete form", () => {
  const exists = async () => (await db.$count(user, eq(user.id, signIn.current!.user.id))) === 1;
  const send = (values: Record<string, string>) => submit(deleteAccountAction, values);

  it("needs the tick and the right password", async () => {
    expect((await send({ password: "right" })).fieldErrors).toHaveProperty("understood");
    expect((await send({ understood: "on" })).fieldErrors).toHaveProperty("password");
    expect((await send({ understood: "on", password: "wrong" })).message).toMatch(/incorrect/);
    expect(await exists()).toBe(true);

    // Without an email key, emails are printed instead.
    const printed = vi.spyOn(console, "info").mockImplementation(() => {});
    const result = await send({ understood: "on", password: "right" });
    await takeEmails();
    expect(result.url).toBe("/sign-in?deleted=success");
    expect(await exists()).toBe(false);
    expect(signIn.signedOut).toBe(1);
    expect(printed.mock.calls.join()).toMatch(
      /to: client@example\.test\n.*Your E-Trabaho account was deleted/,
    );
    printed.mockRestore();
  });

  it("needs a recent sign-in when there is no password", async () => {
    signIn.current!.user.id = "other";
    signIn.hasPassword = false;
    signIn.current!.session.createdAt = new Date(Date.now() - 16 * 60 * 1000);
    expect((await send({ understood: "on" })).message).toMatch(/sign in again/);
    expect(await exists()).toBe(true);
    signIn.current!.session.createdAt = new Date();
    expect((await send({ understood: "on" })).url).toBeDefined();
    expect(await exists()).toBe(false);
  });

  it("refuses admins and owners acting as someone else", async () => {
    signIn.current!.user = { id: "provider", email: "provider@example.test", role: "admin" };
    expect((await send({ understood: "on", password: "right" })).status).toBe("error");
    signIn.current!.user.role = "user";
    signIn.current!.session.impersonatedBy = "owner";
    expect((await send({ understood: "on", password: "right" })).status).toBe("error");
    expect(await exists()).toBe(true);
  });
});
