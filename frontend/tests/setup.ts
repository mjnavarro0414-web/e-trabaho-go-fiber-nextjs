import { readdirSync, readFileSync } from "node:fs";

import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { beforeEach, vi } from "vitest";

import { signedIn, sentEmails } from "./helpers";

/** A fresh Postgres in memory with this project's own migrations. */
vi.mock("@/db", async () => {
  const client = new PGlite();
  for (const folder of readdirSync("drizzle").sort())
    await client.exec(readFileSync(`drizzle/${folder}/migration.sql`, "utf8"));
  const { relations } = await import("@/db/schema");
  const db = drizzle({ client, relations });
  // Neon's driver sends a batch as one transaction; do the same here.
  const batch = async (queries: PromiseLike<unknown>[]) => {
    await client.exec("begin");
    try {
      const results = [];
      for (const query of queries) results.push(await query);
      await client.exec("commit");
      return results;
    } catch (error) {
      await client.exec("rollback");
      throw error;
    }
  };
  return { db: Object.assign(db, { batch }) };
});

class Redirect extends Error {
  constructor(public url: string) {
    super(`redirect to ${url}`);
  }
}
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Redirect(url);
  },
  notFound: () => {
    throw new Error("not found");
  },
}));
vi.mock("next/cache", () => ({ revalidatePath: () => {}, refresh: () => {} }));
vi.mock("next/server", () => ({
  after: (task: () => Promise<void>) => {
    sentEmails.pending.push(task());
  },
}));

vi.mock("@/lib/authentication/session", async () => {
  const { can } = await vi.importActual<
    typeof import("@/lib/authentication/permissions")
  >("@/lib/authentication/permissions");
  const session = async () => {
    if (!signedIn.user) throw new Redirect("/sign-in");
    return { user: signedIn.user };
  };
  return {
    requireSession: session,
    requirePermission: async (permissions: Parameters<typeof can>[1]) => {
      const found = await session();
      if (!can(found.user.role, permissions)) throw new Error("not found");
      return found;
    },
  };
});
vi.mock("@/lib/i18n/server", async () => {
  const { english } = await import("@/lib/i18n/translate");
  return { getT: async () => english };
});
vi.mock("@/lib/authentication/email", async (original) => ({
  ...(await original<typeof import("@/lib/authentication/email")>()),
  sendEmail: async (email: { to: string; subject: string; text: string }) => {
    sentEmails.sent.push(email);
  },
}));

beforeEach(() => {
  signedIn.user = null;
  sentEmails.sent.length = 0;
  sentEmails.pending.length = 0;
});
