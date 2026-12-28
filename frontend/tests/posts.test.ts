import { and, eq } from "drizzle-orm";
import { beforeAll, describe, expect, it } from "vitest";

import {
  answerRequestAction,
  cancelBookingAction,
  requestBookingAction,
} from "@/actions/bookings";
import {
  closePostAction,
  createPostAction,
  offerHelpAction,
  removePostAction,
  reopenPostAction,
} from "@/actions/posts";
import { reviewProviderAction } from "@/actions/providers";
import { db } from "@/db";
import { booking, post, serviceProvider, user } from "@/db/schema";
import { manilaToday } from "@/features/jobs/dates";
import { getHelpOffers, getOpenPosts, getOwnPosts, getPublicPost } from "@/features/jobs/posts";
import { addDays } from "@/features/services/format";

import { addPerson, signInAs, submit, takeEmails } from "./helpers";

beforeAll(async () => {
  await addPerson("client");
  await addPerson("provider", "Carpenter");
  await addPerson("admin", "Electrician");
});

const form = (changes: Record<string, string | string[]> = {}) => ({
  intent: "need",
  categoryId: "1",
  title: "Fix a roof",
  summary: "It leaks",
  details: "One storey\n\nBring a ladder\nBring a ladder",
  barangay: "Poblacion",
  deadline: "",
  priceAmount: "",
  priceUnit: "job",
  priceNote: "",
  availability: ["mon_am"],
  ...changes,
});
async function publish(person: string, changes?: Record<string, string>) {
  signInAs(person);
  const { url } = await submit(createPostAction, form(changes));
  return url?.split("/").at(-1) ?? "";
}

describe("a posted need", () => {
  it("shows on the board, collects offers, and leads to a booking", async () => {
    const id = await publish("client");
    expect(await getPublicPost(id)).toMatchObject({
      priceUnit: "negotiable",
      details: ["One storey", "Bring a ladder"],
      availability: ["mon_am"],
    });

    const offer = { postId: id, body: "I can come on Monday" };
    expect((await submit(offerHelpAction, offer)).status).toBe("error");
    signInAs("provider");
    expect((await submit(offerHelpAction, offer)).status).toBe("success");
    expect((await takeEmails())[0]).toMatchObject({
      to: "client@example.test",
      subject: "provider offered to help",
    });
    expect((await submit(offerHelpAction, offer)).status).toBe("error");
    expect(await getHelpOffers(id)).toMatchObject([{ providerId: "provider", body: offer.body }]);
    expect((await getOwnPosts("client"))[0]?.offers).toBe(1);

    signInAs("client");
    const booked = await submit(requestBookingAction, {
      providerId: "provider",
      categoryId: "1",
      description: "It leaks",
      scheduledOn: addDays(manilaToday(), 1),
      timeSlot: "morning",
      barangay: "Poblacion",
      address: "",
      priceAmount: "",
      priceUnit: "job",
      postId: id,
    });
    expect(booked.url).toBeDefined();
    expect((await db.select().from(booking))[0]?.postId).toBe(id);
  });

  it("can only be closed by its owner and removed by an admin", async () => {
    const id = await publish("client");
    signInAs("provider");
    expect((await submit(closePostAction, { postId: id })).status).toBe("error");
    await expect(submit(removePostAction, { postId: id })).rejects.toThrow("not found");
    expect(await getPublicPost(id)).not.toBeNull();
    signInAs("admin", "admin");
    await submit(removePostAction, { postId: id });
    expect(await getPublicPost(id)).toBeNull();
  });

  it("leaves the board when its account is suspended", async () => {
    const id = await publish("client");
    await db.update(user).set({ banned: true }).where(eq(user.id, "client"));
    expect(await getPublicPost(id)).toBeNull();
    await db.update(user).set({ banned: false }).where(eq(user.id, "client"));
  });
});

describe("a filled need", () => {
  let nextDay = 10;
  /** Asks a provider from the post, who accepts. Gives the booking's id. */
  async function fill(postId: string, provider = "provider") {
    signInAs("client");
    await submit(requestBookingAction, {
      providerId: provider,
      categoryId: "1",
      description: "It leaks",
      scheduledOn: addDays(manilaToday(), nextDay++),
      timeSlot: "morning",
      barangay: "Poblacion",
      address: "",
      priceAmount: "",
      priceUnit: "job",
      postId,
    });
    const [row] = await db
      .select()
      .from(booking)
      .where(and(eq(booking.postId, postId), eq(booking.status, "requested")));
    await takeEmails();
    signInAs(provider);
    const result = await submit(answerRequestAction, { bookingId: row!.id, answer: "accepted" });
    expect(result.status).toBe("success");
    return row!.id;
  }
  const statusOf = async (id: string) =>
    (await db.select().from(post).where(eq(post.id, id)))[0]?.status;

  it("leaves the board when accepted, and returns if the provider cancels", async () => {
    const id = await publish("client");
    const bookingId = await fill(id);
    expect(await statusOf(id)).toBe("filled");
    expect(await getPublicPost(id)).toBeNull();
    expect((await takeEmails())[0]?.text).toContain("off the job board");

    await submit(cancelBookingAction, { bookingId });
    expect(await getPublicPost(id)).not.toBeNull();
    expect((await takeEmails())[0]?.text).toContain("on the job board");
  });

  it("stays filled when the client cancels, until they put it back", async () => {
    const id = await publish("client");
    const bookingId = await fill(id);
    signInAs("other");
    expect((await submit(reopenPostAction, { postId: id })).status).toBe("error");
    signInAs("client");
    await submit(cancelBookingAction, { bookingId });
    expect(await statusOf(id)).toBe("filled");
    expect((await submit(reopenPostAction, { postId: id })).status).toBe("success");
    expect(await getPublicPost(id)).not.toBeNull();
  });

  it("stays filled while someone else is booked for it", async () => {
    const id = await publish("client");
    const first = await fill(id);
    await fill(id, "admin");
    signInAs("provider");
    await submit(cancelBookingAction, { bookingId: first });
    expect(await statusOf(id)).toBe("filled");
  });

  it("can't be put back once closed, removed or past its last day", async () => {
    const id = await publish("client");
    signInAs("client");
    await submit(closePostAction, { postId: id });
    expect((await submit(reopenPostAction, { postId: id })).status).toBe("error");
    for (const values of [
      { status: "removed" as const },
      { status: "filled" as const, deadline: addDays(manilaToday(), -1) },
    ]) {
      await db.update(post).set(values).where(eq(post.id, id));
      expect((await submit(reopenPostAction, { postId: id })).status).toBe("error");
    }
  });

  it("never fills an offer of service", async () => {
    const id = await publish("provider", { intent: "offer" });
    await fill(id);
    expect(await statusOf(id)).toBe("open");
  });
});

describe("a posted offer", () => {
  it("needs a service profile, and hides while that is suspended", async () => {
    expect(await publish("client", { intent: "offer" })).toBe("");
    const id = await publish("provider", { intent: "offer", priceAmount: "700" });
    expect(await getPublicPost(id)).toMatchObject({ priceAmount: "700.00" });

    signInAs("provider");
    await expect(
      submit(reviewProviderAction, { providerId: "provider", decision: "verify" }),
    ).rejects.toThrow("not found");

    signInAs("admin", "admin");
    const review = (providerId: string, decision: string) =>
      submit(reviewProviderAction, { providerId, decision });
    expect((await review("admin", "verify")).status).toBe("error");
    expect((await review("provider", "verify")).status).toBe("success");
    expect((await review("provider", "suspend")).status).toBe("success");
    expect((await review("provider", "suspend")).status).toBe("error");
    expect((await getOpenPosts()).some((post) => post.id === id)).toBe(false);
    expect((await review("provider", "restore")).status).toBe("success");
    expect((await getOpenPosts()).some((post) => post.id === id)).toBe(true);
    const [row] = await db
      .select()
      .from(serviceProvider)
      .where(eq(serviceProvider.userId, "provider"));
    expect(row).toMatchObject({ verifiedBy: "admin", suspendedAt: null });
  });
});
