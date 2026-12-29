import { describe, expect, it } from "vitest";
import { AID_FACTS, dollars, familyCost } from "./tuition";

describe("tuition", () => {
  it("takes away only the grant the family typed", () => {
    expect(familyCost({ tuition: 60000, extras: 2500, grant: 0, years: 4 })).toEqual({ yearly: 62500, total: 250000 });
    expect(familyCost({ tuition: 60000, extras: 0, grant: 70000, years: 2 })).toEqual({ yearly: 0, total: 0 });
  });
  it("reads amounts as people type them", () => {
    expect(["$79,800", " 1200.6 ", "", "abc", "-5"].map(dollars)).toEqual([79800, 1201, 0, 0, 0]);
  });
  it("links every fact to a school's own site", () => {
    for (const s of AID_FACTS) expect(new URL(s.link).hostname, s.school).toMatch(/(^|\.)(peddie\.org|andover\.edu|exeter\.edu)$/);
  });
});
