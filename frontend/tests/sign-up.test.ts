import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { signInAction, signUpAction } from "@/actions/auth";
import { db } from "@/db";
import { session, user } from "@/db/schema";
import { auth } from "@/lib/authentication/auth";
import { EMAIL_VERIFICATION_REQUIRED } from "@/lib/authentication/verification";

import { sentEmails, submit } from "./helpers";

const cookies = new Map<string, string>();
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({
    get: (name: string) => (cookies.has(name) ? { value: cookies.get(name) } : undefined),
    set: (name: string, value: string) => void cookies.set(name, value),
    delete: (name: string) => void cookies.delete(name),
  }),
}));

const printed = vi.spyOn(console, "info").mockImplementation(() => {});
beforeEach(() => {
  cookies.clear();
  printed.mockClear();
  // The breached-password list: this password isn't on it.
  vi.stubGlobal("fetch", async () => new Response(""));
});
afterEach(() => vi.unstubAllGlobals());

/** The link in the last email, which is printed when there is no email key. */
async function emailedLink() {
  await Promise.all(sentEmails.pending.splice(0));
  return printed.mock.calls.flat().join("\n").match(/http\S+verify-email\?\S+/)?.[0];
}

it.skipIf(!EMAIL_VERIFICATION_REQUIRED)("lets nobody in until they open the link sent to their email", async () => {
  const person = { email: "ana@example.test", password: "maliit na bangka 42" };

  expect(await submit(signUpAction, person)).toMatchObject({ url: "/verify-email" });
  expect(await db.select().from(session)).toEqual([]);
  expect(await emailedLink()).toBeDefined();

  // Signing in doesn't get around it, and sends a new link.
  printed.mockClear();
  expect(await submit(signInAction, person)).toMatchObject({ url: "/verify-email" });
  expect(await db.select().from(session)).toEqual([]);
  const link = new URL((await emailedLink())!);

  await auth.api.verifyEmail({ query: { token: link.searchParams.get("token")! } });
  expect(await db.select({ verified: user.emailVerified }).from(user)).toEqual([
    { verified: true },
  ]);
  expect(await submit(signInAction, person)).toMatchObject({ url: "/" });
});

it.skipIf(EMAIL_VERIFICATION_REQUIRED)("signs people in right after they sign up", async () => {
  const person = { email: "ben@example.test", password: "maliit na bangka 42" };

  expect(await submit(signUpAction, person)).toMatchObject({ url: "/dashboard" });
  expect(await db.select().from(session)).toHaveLength(1);
});
