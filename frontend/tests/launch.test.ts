import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { TURNSTILE_SWITCHED_ON } from "@/lib/authentication/captcha";
import { EMAIL_VERIFICATION_REQUIRED } from "@/lib/authentication/verification";

// Each test loads the settings afresh, which is slow the first time.
vi.setConfig({ testTimeout: 30_000 });
beforeEach(() => vi.resetModules());
afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("bot check", () => {
  const answer = (token?: string) => {
    const data = new FormData();
    if (token) data.set("captchaToken", token);
    return data;
  };
  const load = async () => (await import("@/lib/authentication/bot-check")).botCheckError;

  it("asks nothing while there are no keys", async () => {
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "");
    expect(await (await load())(answer())).toBeNull();
  });

  it.skipIf(!TURNSTILE_SWITCHED_ON)("only lets through what Cloudflare confirms", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", "site");
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret");
    const cloudflare = vi.fn(async (_url: string, init: RequestInit) =>
      Response.json({ success: JSON.parse(String(init.body)).response === "good" }),
    );
    vi.stubGlobal("fetch", cloudflare);
    const check = await load();

    expect(await check(answer())).toMatchObject({ status: "error" });
    expect(cloudflare).not.toHaveBeenCalled();
    expect(await check(answer("bad"), { email: "a@b.test" })).toMatchObject({
      status: "error",
      fields: { email: "a@b.test" },
    });
    expect(await check(answer("good"))).toBeNull();

    vi.stubGlobal("fetch", async () => {
      throw new Error("offline");
    });
    expect(await check(answer("good"))).toMatchObject({ status: "error" });
  });
});

describe("settings for a public site", () => {
  const ready = {
    SKIP_ENV_VALIDATION: "",
    NODE_ENV: "production",
    DATABASE_URL: "postgres://unused.invalid/none",
    BETTER_AUTH_SECRET: "x".repeat(32),
    BETTER_AUTH_URL: "https://trabaho.test",
    RESEND_API_KEY: "key",
    EMAIL_FROM: "E-Trabaho <hello@trabaho.test>",
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: "site",
    TURNSTILE_SECRET_KEY: "secret",
  };
  /** What stops the site from starting, or "" when nothing does. */
  async function problems(changes: Record<string, string> = {}) {
    for (const [name, value] of Object.entries({ ...ready, ...changes })) vi.stubEnv(name, value);
    const logged = vi.spyOn(console, "error").mockImplementation(() => {});
    const started = await import("@/env").then(() => true, () => false);
    expect(started).toBe(logged.mock.calls.length === 0);
    return logged.mock.calls.flat().join("\n");
  }

  it("starts when everything is set", async () => {
    expect(await problems()).toBe("");
  });

  it.each([
    ["BETTER_AUTH_URL", { BETTER_AUTH_URL: "http://trabaho.test" }],
  ])("refuses to start over %s", async (name, changes) => {
    expect(await problems(changes)).toContain(name);
  });

  it.skipIf(!EMAIL_VERIFICATION_REQUIRED).each([
    { EMAIL_FROM: "E-Trabaho <onboarding@resend.dev>" },
    { EMAIL_FROM: "" },
  ])("refuses to start with the resend.dev sender: %o", async (changes) => {
    expect(await problems(changes)).toContain("EMAIL_FROM");
  });

  it.skipIf(EMAIL_VERIFICATION_REQUIRED)("only warns about the resend.dev sender", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(await problems({ EMAIL_FROM: "" })).toBe("");
  });

  it.skipIf(!TURNSTILE_SWITCHED_ON)("refuses to start with half the Turnstile keys", async () => {
    expect(await problems({ TURNSTILE_SECRET_KEY: "" })).toContain("TURNSTILE_SECRET_KEY");
  });

  it.skipIf(!TURNSTILE_SWITCHED_ON)("refuses to start without the Turnstile keys", async () => {
    expect(
      await problems({ NEXT_PUBLIC_TURNSTILE_SITE_KEY: "", TURNSTILE_SECRET_KEY: "" }),
    ).toContain("NEXT_PUBLIC_TURNSTILE_SITE_KEY");
  });

  it("lets a production build run on this computer without them", async () => {
    expect(
      await problems({
        BETTER_AUTH_URL: "http://localhost:3000",
        EMAIL_FROM: "",
        NEXT_PUBLIC_TURNSTILE_SITE_KEY: "",
        TURNSTILE_SECRET_KEY: "",
      }),
    ).toBe("");
  });
});
