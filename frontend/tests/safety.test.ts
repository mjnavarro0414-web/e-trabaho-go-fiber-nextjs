import { eq } from "drizzle-orm";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import { answerRequestAction, requestBookingAction } from "@/actions/bookings";
import { sendMessageAction } from "@/actions/messages";
import { createPostAction, offerHelpAction } from "@/actions/posts";
import {
  blockAction,
  handleReportAction,
  reportAction,
  unblockAction,
} from "@/actions/safety";
import { db } from "@/db";
import { booking, conversation, post, report, user, userBlock } from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { getHelpOffers, getOwnPosts } from "@/features/jobs/posts";
import { getThread } from "@/features/messages/messages";
import { getBlock, getBlockedPeople } from "@/features/safety/blocks";
import { countOpenReports, getReports } from "@/features/safety/reports";
import { findTarget } from "@/features/safety/target";
import { findProviders } from "@/features/services/providers";

import { addPerson, signInAs, submit } from "./helpers";

beforeAll(async () => {
  await addPerson("client");
  await addPerson("other");
  await addPerson("provider", "Carpenter");
  await addPerson("admin");
  await addPerson("gone");
});
beforeEach(async () => {
  await db.delete(report);
  await db.delete(userBlock);
  await db.delete(conversation);
  await db.delete(booking);
  await db.delete(post);
});

const idIn = (url?: string) => url?.split("/").at(-1) ?? "";
const write = async (body = "Hello") => {
  signInAs("client");
  return submit(sendMessageAction, { providerId: "provider", body });
};
const book = (scheduledOn = manilaToday()) => {
  signInAs("client");
  return submit(requestBookingAction, {
    providerId: "provider", categoryId: "1", description: "Roof", scheduledOn,
    timeSlot: "morning", barangay: "Poblacion", address: "", priceAmount: "",
    priceUnit: "job",
  });
};
const bookingId = async () => (await db.select().from(booking))[0]!.id;
const finds = async (viewer: string) =>
  (await findProviders(viewer)).map(({ userId }) => userId);

describe("blocking", () => {
  it("keeps two people apart in both directions, until it's undone", async () => {
    const thread = idIn((await write()).url);
    expect(await finds("client")).toContain("provider");

    // The provider can block a client they share a conversation with.
    signInAs("provider");
    expect((await submit(blockAction, { conversation: thread })).status).toBe("success");
    expect((await submit(blockAction, { conversation: thread })).status).toBe("success");
    expect(await getBlock("provider", "client")).toEqual({ byMe: true });
    expect(await getBlock("client", "provider")).toEqual({ byMe: false });

    expect(await finds("client")).not.toContain("provider");
    expect(await finds("other")).toContain("provider");
    // Neither message lets the client know they were blocked.
    expect((await book()).message).toBe("This service provider isn't taking work right now.");
    expect((await getThread(thread, "client"))?.closed).toBe("provider can't get messages right now.");
    expect((await getThread(thread, "provider"))?.closed).toMatch(/You blocked client/);
    for (const person of ["client", "provider"]) {
      signInAs(person);
      expect((await submit(sendMessageAction, { conversationId: thread, body: "Hi" })).status).toBe("error");
    }

    // Only the blocker can undo it.
    signInAs("client");
    await submit(unblockAction, { personId: "provider" });
    expect(await getBlock("provider", "client")).not.toBeNull();
    expect(await getBlockedPeople("client")).toEqual([]);
    expect(await getBlockedPeople("provider")).toMatchObject([{ userId: "client" }]);
    signInAs("provider");
    await submit(unblockAction, { personId: "client" });
    expect((await book()).url).toBeDefined();
  });

  it("stops a waiting request from being accepted, but not declined", async () => {
    await book();
    signInAs("client");
    await submit(blockAction, { provider: "provider" });
    signInAs("provider");
    const id = await bookingId();
    expect((await submit(answerRequestAction, { bookingId: id, answer: "accepted" })).status).toBe("error");
    expect((await submit(answerRequestAction, { bookingId: id, answer: "declined" })).status).toBe("success");
  });

  it("stops offers to help and hides earlier ones", async () => {
    const publish = async () => {
      signInAs("client");
      return idIn((await submit(createPostAction, {
        intent: "need", categoryId: "1", title: "Roof", summary: "Leaks", details: "",
        barangay: "Poblacion", deadline: "", priceAmount: "", priceUnit: "job",
        priceNote: "", availability: [],
      })).url);
    };
    const [first, second] = [await publish(), await publish()];
    signInAs("provider");
    await submit(offerHelpAction, { postId: first, body: "I can" });
    expect(await getHelpOffers(first)).toHaveLength(1);

    signInAs("client");
    await submit(blockAction, { provider: "provider" });
    expect(await getHelpOffers(first)).toHaveLength(0);
    expect((await getOwnPosts("client")).every((item) => !item.offers)).toBe(true);
    signInAs("provider");
    expect((await submit(offerHelpAction, { postId: second, body: "I can" })).status).toBe("error");
  });
});

describe("reporting", () => {
  const send = (person: string, ref: Record<string, string>, extra = {}) => {
    signInAs(person);
    return submit(reportAction, { ...ref, reason: "scam", details: "Asked for a deposit", ...extra });
  };
  const handle = (reportId: string, outcome = "acted") =>
    submit(handleReportAction, { reportId, outcome, adminNote: "Called them" });

  it("only works from something the person can see", async () => {
    const thread = idIn((await write()).url);
    await book();
    const id = await bookingId();
    expect(await findTarget("other", { conversation: thread })).toBeNull();
    expect(await findTarget("other", { booking: id })).toBeNull();
    expect(await findTarget("provider", { provider: "client" })).toBeNull();
    expect(await findTarget("provider", { provider: "provider" })).toBeNull();
    expect(await findTarget("provider", { booking: id })).toMatchObject({ personId: "client" });
    expect((await send("other", { booking: id })).status).toBe("error");
    expect((await send("client", { provider: "provider" }, { details: " " })).fieldErrors).toHaveProperty("details");
    expect((await send("client", { provider: "provider" }, { reason: "" })).fieldErrors).toHaveProperty("reason");
    expect(await db.$count(report)).toBe(0);
  });

  it("gives admins the conversation, and lets one of them close it once", async () => {
    const thread = idIn((await write("Pay me first")).url);
    expect((await send("provider", { conversation: thread }, { block: "on" })).status).toBe("success");
    expect(await getBlock("provider", "client")).toEqual({ byMe: true });

    expect(await countOpenReports("admin")).toBe(1);
    const [open] = await getReports("admin", "open");
    expect(open).toMatchObject({
      reason: "scam", reporterName: "provider", reportedName: "client",
      isProvider: false, totalAbout: 1, post: null, booking: null,
      messages: [{ body: "Pay me first", senderId: "client" }],
    });

    signInAs("other");
    await expect(handle(open!.id)).rejects.toThrow("not found");
    signInAs("admin", "admin");
    expect((await handle(open!.id)).status).toBe("success");
    expect((await handle(open!.id, "dismissed")).status).toBe("error");
    expect(await getReports("admin", "open")).toEqual([]);
    expect(await getReports("admin", "handled")).toMatchObject([
      { status: "acted", handlerName: "admin", adminNote: "Called them" },
    ]);
  });

  it("keeps admins away from reports they are part of", async () => {
    await send("client", { provider: "provider" });
    const [row] = await db.select().from(report);
    for (const person of ["client", "provider"]) {
      expect(await countOpenReports(person)).toBe(0);
      expect(await getReports(person, "open")).toEqual([]);
      signInAs(person, "admin");
      expect((await handle(row!.id)).status).toBe("error");
    }
  });

  it("stays on record when the reporter deletes their account", async () => {
    await send("gone", { provider: "provider" });
    await db.delete(user).where(eq(user.id, "gone"));
    expect(await getReports("admin", "open")).toMatchObject([
      { reporterName: null, reportedName: "provider" },
    ]);
  });
});
