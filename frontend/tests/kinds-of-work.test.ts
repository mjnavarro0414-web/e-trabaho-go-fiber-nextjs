import { beforeAll, describe, expect, it } from "vitest";

import { setUpAccountAction } from "@/actions/accounts";
import { saveProviderAction } from "@/actions/profile";
import { db } from "@/db";
import { category, user } from "@/db/schema";
import { findProviders, getProviderCategories } from "@/features/services/providers";
import { categoriesFor } from "@/features/services/search-words";

import { addPerson, signInAs, submit } from "./helpers";

const plumbing = "3";

beforeAll(async () => {
  await addPerson("viewer");
  await addPerson("liza", "All-around repairs");
});

const save = (categoryIds: string[]) =>
  submit(saveProviderAction, {
    headline: "All-around repairs",
    bio: "",
    yearsExperience: "",
    isAvailable: "on",
    categoryIds,
  });

describe("kinds of work", () => {
  it("must be picked, and can be changed", async () => {
    signInAs("liza");
    expect((await save([])).fieldErrors).toHaveProperty("categoryIds");
    expect((await save(["999"])).status).toBe("error");
    expect((await save(["1", plumbing, plumbing])).status).toBe("success");
    expect(await getProviderCategories("liza")).toHaveLength(2);
    expect((await save([plumbing])).status).toBe("success");
    expect(await getProviderCategories("liza")).toMatchObject([{ name: "Plumbing" }]);
  });

  it("are how a search finds someone, in English or Filipino", async () => {
    const found = async (query: string) =>
      (await findProviders("viewer", { query })).map((item) => item.userId);
    for (const query of ["tubero", "Plumber", "plumbing", "repairs", ""])
      expect(await found(query), query).toEqual(["liza"]);
    expect(await found("labandera")).toEqual([]);
  });

  it("are saved during onboarding too", async () => {
    await db.insert(user).values({
      id: "new", name: "new", email: "new@example.test", emailVerified: true,
    });
    signInAs("new");
    const form = {
      type: "personal", displayName: "New", barangay: "Labasan", phone: "0917 123 4567",
      offersServices: "on", headline: "Welder", bio: "", yearsExperience: "",
    };
    expect((await submit(setUpAccountAction, form)).fieldErrors).toHaveProperty("categoryIds");
    expect((await submit(setUpAccountAction, { ...form, categoryIds: ["1"] })).url).toBe("/dashboard");
    expect(await getProviderCategories("new")).toHaveLength(1);
  });

  it("only use words for categories that exist", async () => {
    const slugs = (await db.select().from(category)).map((item) => item.slug);
    const known = ["karpintero", "kuryente", "tubero", "labandera", "guro", "tsuper", "magsasaka", "kusinero", "barbero", "tindera", "encoder"];
    for (const word of known) {
      const [slug] = categoriesFor(word);
      expect(slugs, word).toContain(slug);
    }
    expect(categoriesFor("an")).toEqual([]);
  });
});
