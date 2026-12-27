import { describe, expect, it } from "vitest";
import type { School } from "@/types/school";
import { scoreSchoolForUser } from "./personalization";

const GRADES = ["academics", "sports", "arts", "clubs", "diversity", "college_prep", "campus", "facilities", "faculty"];
const school = (grade: string | null) =>
  ({ id: "1", name: "Sample", state: "NJ", boarding: false, notes: null, tuition: null, ...Object.fromEntries(GRADES.map((g) => [`${g}_grade`, grade])) }) as School;
const prefs = { onboarding_completed: true, interests: ["Athletics", "Arts", "Academics"], priorities: ["Strong academics", "Campus life", "College placement"] };

describe("matching a school to a student", () => {
  it("scores a better-graded school higher", () => {
    const scores = ["A+", "A-", "B", "C", "F"].map((g) => scoreSchoolForUser(school(g), prefs).score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
    expect(new Set(scores).size).toBe(scores.length);
  });

  it("only calls a school strong at something it is graded well in", () => {
    expect(scoreSchoolForUser(school("A"), prefs).reasons).toEqual(["Strong athletics", "Great arts", "Top academics"]);
    expect(scoreSchoolForUser(school("B+"), prefs).reasons).toEqual(["Strong athletics", "Great arts"]);
    for (const g of ["C", "D", "F", null]) expect(scoreSchoolForUser(school(g), prefs).reasons, String(g)).toEqual([]);
  });
});
