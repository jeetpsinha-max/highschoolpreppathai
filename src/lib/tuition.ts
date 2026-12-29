/** What a family pays, from numbers they type in. Nothing here guesses at aid. */
export function familyCost({ tuition, extras, grant, years }: { tuition: number; extras: number; grant: number; years: number }) {
  const yearly = Math.max(0, tuition + extras - grant);
  return { yearly, total: yearly * years };
}

/** A dollar amount as typed: "$79,800" is 79800, and anything unreadable is 0. */
export function dollars(text: string): number {
  const n = Number(text.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

/** When the facts below were read on each school's own site. */
export const AID_FACTS_READ = "December 28, 2026";

/** Each line restates the linked page of the school itself. Check the pages again before changing the date above. */
export const AID_FACTS = [
  {
    school: "The Peddie School",
    facts: ["Aid is a grant, not a loan.", "The aid application goes through Clarity and is due January 15.", "Families apply again each year."],
    link: "https://peddie.org/admission/how-to-apply/apply-for-financial-assistance/",
  },
  {
    school: "Phillips Academy Andover",
    facts: ["Admits students regardless of financial need.", "Says it meets full demonstrated need with grants, not loans.", "Families apply for aid at the same time as admission."],
    link: "https://www.andover.edu/admission/tuition-and-financial-aid",
  },
  {
    school: "Phillips Exeter Academy",
    facts: [
      "Free for families earning under $150,000 who live and work in the U.S. and have only W-2 income, starting with 2027 admission.",
      "The aid application goes through Clarity and is due January 15.",
      "Has its own aid estimator on the linked page.",
    ],
    link: "https://exeter.edu/admissions/financial-aid/financial-aid-calculator/",
  },
];
