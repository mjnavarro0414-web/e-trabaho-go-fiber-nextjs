import { expect, test } from "vitest";

import { findCurrentHref } from "@/lib/navigation";

test("marks the closest link above a page", () => {
  const hrefs = ["/admin", "/admin/users", "/providers"];
  expect(findCurrentHref(hrefs, "/admin/users")).toBe("/admin/users");
  expect(findCurrentHref(hrefs, "/providers/abc")).toBe("/providers");
  expect(findCurrentHref(hrefs, "/providers-list")).toBeUndefined();
});

test("the client dashboard is the dashboard unless it has its own link", () => {
  expect(findCurrentHref(["/dashboard"], "/client")).toBe("/dashboard");
  expect(findCurrentHref(["/dashboard", "/client"], "/client")).toBe("/client");
});
