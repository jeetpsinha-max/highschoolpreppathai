import { describe, expect, it, vi } from "vitest";
import type { School } from "@/types/school";
import { bestMatch, gradeRows, schoolOfTheDay, schoolPlace, tuitionText } from "./schoolText";
import { fetchAll, PAGE_ROWS, searchParts } from "./fetchAll";

const GRADES = ["academics", "sports", "arts", "clubs", "diversity", "college_prep", "campus", "facilities", "faculty"];
const school = (id: string, name: string, more: Partial<School> = {}, grade: string | null = "A") =>
  ({ id, name, city: "Sampleton", state: "NJ", boarding: false, ...Object.fromEntries(GRADES.map((g) => [`${g}_grade`, grade])), ...more }) as School;

describe("school text", () => {
  it("leaves out what isn't known", () => {
    expect(schoolPlace({ city: "Sampleton", state: null })).toBe("Sampleton");
    expect(schoolPlace({ city: null, state: null })).toBe("");
    expect([tuitionText(null), tuitionText(0), tuitionText(64500)]).toEqual([null, "Free", "$65k a year"]);
  });

  it("counts dorms only at boarding schools, and skips missing grades", () => {
    expect(gradeRows(school("1", "Day", { dorms_grade: "B" })).map((r) => r.label)).not.toContain("Dorms");
    expect(gradeRows(school("1", "Board", { boarding: true, dorms_grade: "B" })).at(-1)).toEqual({ label: "Dorms", grade: "B" });
    expect(gradeRows(school("1", "Gap", { arts_grade: "N/A" })).map((r) => r.label)).not.toContain("Arts");
  });
});

describe("school of the day", () => {
  const list = [school("b", "Beta"), school("a", "Alpha"), school("c", "Low", {}, "C"), school("d", "Bare", {}, null)];
  it("stays the same all day, changes the next, and needs a full report card", () => {
    const morning = schoolOfTheDay(list, new Date(2026, 11, 27, 8));
    expect(schoolOfTheDay([...list].reverse(), new Date(2026, 11, 27, 23))).toBe(morning);
    expect(schoolOfTheDay(list, new Date(2026, 11, 28))).not.toBe(morning);
    expect(["Alpha", "Beta"]).toContain(morning?.name);
    expect(schoolOfTheDay([list[2], list[3]], new Date())).toBeNull();
  });
});

describe("best match", () => {
  const list = [school("1", "New Marlow School"), school("2", "Marlow Academy"), school("3", "Hill School", { city: "Marlow" })];
  it("prefers the start of a name, then a word in it, then the city", () => {
    expect(bestMatch(list, "marlow")?.id).toBe("2");
    expect(bestMatch([list[0], list[2]], "marlow")?.id).toBe("1");
    expect(bestMatch([list[2]], "marlow")?.id).toBe("3");
  });
  it("waits for two letters and admits when nothing fits", () => {
    expect(bestMatch(list, "m")).toBeNull();
    expect(bestMatch(list, "zzz")).toBeNull();
  });
});

describe("reading every school", () => {
  it("keeps asking until a page comes back short", async () => {
    const rows = Array.from({ length: PAGE_ROWS + 750 }, (_, i) => i);
    const page = vi.fn((from: number, to: number) => Promise.resolve({ data: rows.slice(from, to + 1), error: null }));
    expect(await fetchAll(page)).toEqual(rows);
    expect(page).toHaveBeenCalledTimes(2);
  });
  it("passes on an error instead of showing half a list", async () => {
    await expect(fetchAll(() => Promise.resolve({ data: null, error: new Error("down") }))).rejects.toThrow("down");
  });
  it("splits a search on commas and drops characters the filter would trip on", () => {
    expect(searchParts("Princeton, NJ")).toEqual(["Princeton", "NJ"]);
    expect(searchParts(" St. Mary's (Hall) ")).toEqual(["St. Mary's Hall"]);
    expect(searchParts("%,")).toEqual([]);
  });
});
