import { describe, expect, it } from "vitest";
import { countWords, feedbackRequest, strayQuotes } from "./essayFeedback";

const draft = "I didn’t plan to fix the radio. It sat in our garage for years, and one rainy Sunday I opened it.";

describe("essay feedback", () => {
  it("counts words", () => {
    expect(countWords("  ")).toBe(0);
    expect(countWords(draft)).toBe(21);
  });

  it("asks about the student's own question, and for no score or chances", () => {
    const ask = feedbackRequest("  What are you curious about? ");
    expect(ask).toContain('"What are you curious about?"');
    expect(ask).toMatch(/Don't give a score/);
    expect(feedbackRequest("")).not.toContain("The question I'm answering");
  });

  it("accepts lines that are in the draft, whatever the quote marks", () => {
    expect(strayQuotes(`## Lines\n> "I didn't plan to fix the radio."\nGood.\n> It sat in our garage … one rainy Sunday I opened it`, draft)).toEqual([]);
  });

  it("finds lines the student never wrote", () => {
    expect(strayQuotes("> I felt really happy when our team won.\nTry again.", draft)).toEqual(["I felt really happy when our team won."]);
  });
});
