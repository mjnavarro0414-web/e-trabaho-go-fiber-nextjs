import { eq } from "drizzle-orm";
import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";

import { answerRequestAction, requestBookingAction } from "@/actions/bookings";
import { markReadAction, sendMessageAction } from "@/actions/messages";
import { createPostAction, offerHelpAction } from "@/actions/posts";
import { db } from "@/db";
import { booking, conversation, post, serviceProvider, user } from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { findOffer, getHelpOffers, getOwnPosts } from "@/features/jobs/posts";
import {
  countUnread,
  findRecipient,
  getMessages,
  getThread,
  getThreads,
} from "@/features/messages/messages";

import { addPerson, signInAs, submit, takeEmails } from "./helpers";

beforeAll(async () => {
  await addPerson("client");
  await addPerson("other", "Plumber");
  await addPerson("provider", "Carpenter");
});
beforeEach(async () => {
  await db.delete(conversation);
  await db.delete(booking);
  await db.delete(post);
});
afterEach(() => vi.useRealTimers());

const send = (person: string, to: Record<string, string>, body = "Hello") => {
  signInAs(person);
  return submit(sendMessageAction, { ...to, body });
};
const read = (person: string, id: string) => {
  signInAs(person);
  return markReadAction(id);
};
const idIn = (url?: string) => url?.split("/").at(-1) ?? "";

async function book(postId = "") {
  signInAs("client");
  await submit(requestBookingAction, {
    providerId: "provider", categoryId: "1", description: "Roof",
    scheduledOn: manilaToday(), timeSlot: "morning", barangay: "Poblacion",
    address: "", priceAmount: "", priceUnit: "job", postId,
  });
  await takeEmails();
  return (await db.select().from(booking))[0]!.id;
}
async function offerOnNeed() {
  signInAs("client");
  const { url } = await submit(createPostAction, {
    intent: "need", categoryId: "1", title: "Fix a roof", summary: "It leaks",
    details: "", barangay: "Poblacion", deadline: "", priceAmount: "",
    priceUnit: "job", priceNote: "", availability: [],
  });
  const postId = idIn(url);
  signInAs("provider");
  await submit(offerHelpAction, { postId, body: "I can come Monday" });
  await takeEmails();
  return { postId, threadId: (await findOffer(postId, "provider"))! };
}

it("lets a client ask a provider, who replies in the same conversation", async () => {
  const id = idIn((await send("client", { providerId: "provider" }, "How much?")).url);
  expect(await takeEmails()).toMatchObject([
    { to: "provider@example.test", subject: "client sent you a message" },
  ]);
  expect(await countUnread("provider")).toBe(1);
  expect(await countUnread("client")).toBe(0);
  expect(await getThreads("provider")).toMatchObject([
    { id, asProvider: true, otherName: "client", lastBody: "How much?", lastIsMine: false, unread: 1 },
  ]);

  expect((await send("provider", { conversationId: id }, "₱700")).status).toBe("success");
  await read("provider", id);
  expect(await countUnread("provider")).toBe(0);
  expect(await countUnread("client")).toBe(1);
  expect((await getMessages(id)).map(({ body }) => body)).toEqual(["How much?", "₱700"]);

  // Asking again from the provider's page doesn't start another one.
  expect(idIn((await send("client", { providerId: "provider" })).url)).toBe(id);
  expect(await db.$count(conversation)).toBe(1);
});

it("keeps everyone else out", async () => {
  const id = idIn((await send("client", { providerId: "provider" })).url);
  expect(await getThread(id, "other")).toBeNull();
  expect((await send("other", { conversationId: id })).status).toBe("error");
  await read("other", id);
  expect(await countUnread("provider")).toBe(1);
  expect(await getThreads("other")).toEqual([]);
  expect(await getMessages(id)).toHaveLength(1);
});

it("lets a provider write first only to a client with an open booking", async () => {
  // As a client of someone else's services this is allowed; as a provider it isn't.
  expect((await send("provider", { providerId: "client" })).status).toBe("error");
  expect((await send("provider", { providerId: "provider" })).status).toBe("error");

  const bookingId = await book();
  expect((await send("other", { bookingId })).status).toBe("error");
  const id = idIn((await send("provider", { bookingId }, "Which roof?")).url);
  expect(await getThread(id, "provider")).toMatchObject({ asProvider: true, otherId: "client" });
  expect((await findRecipient("client", { bookingId }))?.threadId).toBe(id);
  expect((await findRecipient("client", { providerId: "provider" }))?.threadId).toBe(id);

  await db.delete(conversation);
  signInAs("provider");
  await submit(answerRequestAction, { bookingId, answer: "declined" });
  expect((await send("provider", { bookingId })).status).toBe("error");
});

it("keeps replies to an offer out of the list of offers", async () => {
  const { postId, threadId } = await offerOnNeed();
  await send("client", { conversationId: threadId }, "What time?");
  await send("provider", { conversationId: threadId }, "Nine");
  expect(await getHelpOffers(postId)).toMatchObject([
    { conversationId: threadId, body: "I can come Monday" },
  ]);
  expect((await getOwnPosts("client"))[0]?.offers).toBe(1);

  // A booking made from the offer continues that conversation.
  const bookingId = await book(postId);
  expect((await findRecipient("provider", { bookingId }))?.threadId).toBe(threadId);
});

it("doesn't count a question as an offer to help", async () => {
  const { postId } = await offerOnNeed();
  await send("client", { providerId: "other" });
  expect(await getHelpOffers(postId)).toHaveLength(1);
  expect(await findOffer(postId, "other")).toBeNull();
});

it("emails once, not for every message", async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  const start = Date.now();
  const after = (minutes: number) => vi.setSystemTime(start + minutes * 60_000);
  const id = idIn((await send("client", { providerId: "provider" }, "Secret plan")).url);
  const [email] = await takeEmails();
  expect(email?.text).not.toContain("Secret plan");

  after(10);
  await send("client", { conversationId: id });
  expect(await takeEmails()).toHaveLength(0); // still unread
  await read("provider", id);
  after(12);
  await send("client", { conversationId: id });
  expect(await takeEmails()).toHaveLength(0); // reading along
  await read("provider", id);
  after(30);
  await send("client", { conversationId: id });
  expect(await takeEmails()).toHaveLength(1); // they left
  after(100);
  await send("client", { conversationId: id });
  expect(await takeEmails()).toHaveLength(1); // a reminder, much later
});

it("closes while the provider is suspended or the other account is banned", async () => {
  const id = idIn((await send("client", { providerId: "provider" })).url);
  const suspend = (suspendedAt: Date | null) =>
    db.update(serviceProvider).set({ suspendedAt }).where(eq(serviceProvider.userId, "provider"));
  await suspend(new Date());
  for (const person of ["client", "provider"])
    expect((await send(person, { conversationId: id })).status).toBe("error");
  await suspend(null);

  const ban = (banned: boolean) =>
    db.update(user).set({ banned }).where(eq(user.id, "client"));
  await ban(true);
  expect((await send("provider", { conversationId: id })).message).toMatch(/can't get messages/);
  await ban(false);
  expect((await send("provider", { conversationId: id })).status).toBe("success");
});

it("refuses empty and very long messages", async () => {
  for (const body of ["  ", "x".repeat(1001)])
    expect((await send("client", { providerId: "provider" }, body)).fieldErrors).toHaveProperty("body");
  expect(await db.$count(conversation)).toBe(0);
});
