export const MIN_WORDS = 50;

export const countWords = (text: string) => (text.trim() ? text.trim().split(/\s+/).length : 0);

/** What the assistant is asked. It goes with the draft itself, which is sent separately. */
export function feedbackRequest(prompt: string): string {
  return `Please give me feedback on my essay draft.${prompt.trim() ? `\n\nThe question I'm answering is: "${prompt.trim()}"` : ""}

Use these headings:
## What works
## What to work on
## Lines to look at
## Next step

Rules:
- Only comment on what is really in my draft. If it is too short or off the question, say so plainly.
- Under "Lines to look at", pick up to four sentences. Copy each one word for word on its own line starting with "> ", then say underneath what I could change and why. Let me do the rewriting.
- Don't give a score, a grade or a percentage, and don't guess my chances of getting in.
- Don't say what a school is looking for unless my question says it.`;
}

const plain = (s: string) => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”"*_]/g, "").replace(/[–—]/g, "-").replace(/\s+/g, " ").replace(/^[\s'.…]+|[\s'.…]+$/g, "");

/** Lines the feedback quotes that aren't in the draft, so the student can be told. */
export function strayQuotes(feedback: string, draft: string): string[] {
  const own = plain(draft);
  return feedback
    .split("\n")
    .map((line) => line.match(/^\s*>\s*(.+)$/)?.[1].trim() ?? "")
    .filter((quote) => plain(quote) && !quote.split(/\s*(?:\.\.\.|…)\s*/).every((part) => own.includes(plain(part))));
}
