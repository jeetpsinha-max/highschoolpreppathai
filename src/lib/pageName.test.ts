import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { pageName } from "./pageName";

describe("pageName", () => {
  it("knows every route in App.tsx", () => {
    const app = readFileSync("src/App.tsx", "utf8");
    const routes = [...app.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]).filter((r) => r !== "*");
    expect(routes.length).toBeGreaterThan(25);
    for (const route of routes) expect(pageName(route)).toBe(route);
  });

  it("leaves out record ids, queries and fragments", () => {
    expect(pageName("/schools/3f2c-99?from=maya@example.com")).toBe("/schools/:id");
    expect(pageName("/auth?next=/documents#access_token=secret")).toBe("/auth");
    expect(pageName("/schools/compare/")).toBe("/schools/compare");
    expect(pageName("")).toBe("/");
  });

  it("does not repeat an address it doesn't know", () => {
    expect(pageName("/maya-lopez/essay")).toBe("unknown page");
    expect(pageName("/schools/")).toBe("/schools");
  });
});
