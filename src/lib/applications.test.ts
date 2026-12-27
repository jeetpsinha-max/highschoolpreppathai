import { describe, expect, it } from "vitest";
import { type Application, loadApplications, nextDeadline, saveApplications, shortDate, today } from "./applications";

const app = (over: Partial<Application> = {}): Application => ({ id: "a", schoolName: "Sample Hall", category: "Target", deadline: "2027-01-15", status: "Not Started", ...over });
const store = (value: string | null = null) => {
  let v = value;
  return { getItem: () => v, setItem: (_: string, next: string) => { v = next; } };
};

describe("applications", () => {
  it("starts empty: a new visitor sees nothing they didn't add", () => expect(loadApplications(store())).toEqual([]));

  it("gives back what was saved", () => {
    const s = store();
    expect(saveApplications([app()], s)).toBe(true);
    expect(loadApplications(s)).toEqual([app()]);
  });

  it("survives storage that is broken, foreign or refused", () => {
    expect(loadApplications(store("{oops"))).toEqual([]);
    expect(loadApplications(store('{"a":1}'))).toEqual([]);
    expect(loadApplications(store(JSON.stringify([null, { id: 1 }, app({ status: "Lost" as never }), app()])))).toEqual([app()]);
    const refuse = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); } };
    expect(loadApplications(refuse)).toEqual([]);
    expect(saveApplications([app()], refuse)).toBe(false);
  });

  it("finds the next deadline among applications still to send", () => {
    const apps = [app({ deadline: "2027-02-01" }), app({ deadline: "2027-01-10", status: "Submitted" }), app({ deadline: "2026-12-01" }), app({ deadline: "" })];
    expect(nextDeadline(apps, "2026-12-27")).toBe("2027-02-01");
    expect(nextDeadline([], "2026-12-27")).toBeNull();
  });

  it("reads dates as local days", () => {
    expect(today(new Date(2026, 11, 27, 23, 30))).toBe("2026-12-27");
    expect(shortDate("2026-12-31", new Date(2026, 11, 27))).toBe("Dec 31");
    expect(shortDate("2027-01-15", new Date(2026, 11, 27))).toBe("Jan 15, 2027");
  });
});
