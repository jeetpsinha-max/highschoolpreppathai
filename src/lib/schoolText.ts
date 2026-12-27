import type { School } from "@/types/school";
import { calculateOverallGrade, gradeToRank, GRADE_CATEGORIES } from "@/lib/grading";

/** "Princeton, NJ", or the part that is known, or "" when neither is. */
export function schoolPlace(school: Pick<School, "city" | "state">): string {
  return [school.city, school.state].filter(Boolean).join(", ");
}

export function tuitionText(tuition: number | null): string | null {
  if (tuition == null) return null;
  if (tuition === 0) return "Free";
  return tuition < 1000 ? `$${tuition}` : `$${Math.round(tuition / 1000)}k a year`;
}

/** The grades a school has, in report-card order. Dorms only count at boarding schools. */
export function gradeRows(school: School): { label: string; grade: string }[] {
  return GRADE_CATEGORIES.filter((c) => c.key !== "dorms" || school.boarding).flatMap((c) => {
    const grade = school[c.field] as string | null;
    return grade && grade !== "N/A" ? [{ label: c.label, grade }] : [];
  });
}

/** One school with a full report card, a different one each day. Everyone sees the same one that day. */
export function schoolOfTheDay(schools: School[], day: Date): School | null {
  const full = schools
    .filter((s) => gradeRows(s).length >= 9 && gradeToRank(calculateOverallGrade(s)) >= gradeToRank("A-"))
    .sort((a, b) => a.id.localeCompare(b.id));
  if (!full.length) return null;
  const n = Math.floor(Date.UTC(day.getFullYear(), day.getMonth(), day.getDate()) / 86_400_000);
  return full[n % full.length];
}

/** The school that best fits what someone has typed: the name's start first, then any word, then the place. */
export function bestMatch(schools: School[], typed: string): School | null {
  const q = typed.trim().toLowerCase();
  if (q.length < 2) return null;
  const score = (s: School) => {
    const name = s.name.toLowerCase();
    if (name.startsWith(q)) return 3;
    if (name.includes(` ${q}`)) return 2;
    if (name.includes(q) || (s.city ?? "").toLowerCase().startsWith(q)) return 1;
    return 0;
  };
  let best: School | null = null;
  let top = 0;
  for (const s of schools) {
    const n = score(s);
    if (n > top) { best = s; top = n; }
  }
  return best;
}
