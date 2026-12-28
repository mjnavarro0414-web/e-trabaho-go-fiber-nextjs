import { expect, it } from "vitest";

import { db } from "@/db";
import { session } from "@/db/schema";
import { findOwnSessionToken, getOwnSessions } from "@/lib/authentication/own-sessions";

import { addPerson } from "./helpers";

const HOUR = 60 * 60 * 1000;

it("lists someone's own devices, however long ago they signed in, without tokens", async () => {
  await addPerson("ana");
  await addPerson("ben");
  const add = (id: string, userId: string, expiresIn: number) =>
    db.insert(session).values({
      id, userId, token: `token-${id}`, userAgent: "Chrome",
      createdAt: new Date(Date.now() - 5 * 24 * HOUR), updatedAt: new Date(),
      expiresAt: new Date(Date.now() + expiresIn),
    });
  await add("old", "ana", HOUR);
  await add("expired", "ana", -HOUR);
  await add("theirs", "ben", HOUR);

  const sessions = await getOwnSessions("ana");
  expect(sessions.map(({ id }) => id)).toEqual(["old"]);
  expect(JSON.stringify(sessions)).not.toContain("token-");

  expect(await findOwnSessionToken("ana", "old")).toBe("token-old");
  expect(await findOwnSessionToken("ana", "expired")).toBeNull();
  expect(await findOwnSessionToken("ana", "theirs")).toBeNull();
});
