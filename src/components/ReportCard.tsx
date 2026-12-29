import { Link } from "react-router-dom";
import type { School } from "@/types/school";
import { calculateOverallGrade, getGradeDescription, getGradeInk, getOverallGradeColor } from "@/lib/grading";
import { gradeRows, schoolPlace, tuitionText } from "@/lib/schoolText";
import { cn } from "@/lib/utils";

/** The school's overall letter, as a stamp. */
export function OverallGrade({ grade, className }: { grade: string; className?: string }) {
  return (
    <span
      role="img"
      aria-label={grade === "-" ? "No overall grade yet" : `Overall grade ${grade}`}
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-md font-display text-xl font-bold",
        getOverallGradeColor(grade),
        className,
      )}
    >
      {grade === "-" ? "–" : grade}
    </span>
  );
}

/** Every category grade in a small ruled grid. Used where many schools are compared at once. */
export function GradeGrid({ school }: { school: School }) {
  const rows = gradeRows(school);
  if (!rows.length) return <p className="text-sm text-muted-foreground">No category grades yet.</p>;
  return (
    <dl className="grid grid-cols-5 gap-px overflow-hidden rounded-md border bg-border">
      {rows.map(({ label, grade }) => (
        <div key={label} className="flex flex-col-reverse items-center bg-card py-1.5">
          <dt className="max-w-full truncate text-xs tracking-tight text-muted-foreground">{label === "College Prep" ? "College" : label}</dt>
          <dd className={cn("font-display text-lg font-bold leading-6", getGradeInk(grade))}>{grade}</dd>
        </div>
      ))}
      {Array.from({ length: (5 - (rows.length % 5)) % 5 }).map((_, i) => (
        <div key={i} className="bg-card" aria-hidden="true" />
      ))}
    </dl>
  );
}

/** Every category grade as a ruled list, like the inside of a report card. */
export function GradeList({ school, columns = 1 }: { school: School; columns?: 1 | 2 }) {
  const rows = gradeRows(school);
  if (!rows.length) return <p className="text-sm text-muted-foreground">No category grades yet.</p>;
  return (
    <dl className={cn("grid", columns === 2 && "gap-x-8 sm:grid-cols-2")}>
      {rows.map(({ label, grade }) => (
        <div key={label} className="flex items-baseline justify-between gap-3 border-b py-2">
          <dt className="text-sm">{label}</dt>
          <dd className="flex items-baseline gap-2">
            <span className="text-xs text-muted-foreground">{getGradeDescription(grade)}</span>
            <span className={cn("w-8 text-right font-display text-lg font-bold leading-none", getGradeInk(grade))}>{grade}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** A whole school on one card, for the home page. */
export function ReportCard({ school, caption }: { school: School; caption: string }) {
  const overall = calculateOverallGrade(school);
  const facts = [
    school.boarding ? "Boarding" : "Day school",
    tuitionText(school.tuition),
    school.acceptance_rate != null ? `${Math.round(school.acceptance_rate)}% accepted` : null,
    school.enrollment != null ? `${school.enrollment.toLocaleString()} students` : null,
  ].filter(Boolean);

  return (
    <article className="rounded-md border border-border bg-card p-5 text-card-foreground sm:p-6">
      <p className="text-sm text-muted-foreground">{caption}</p>
      <header className="mt-2 flex items-start justify-between gap-4 border-b-2 border-foreground pb-4">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold leading-tight">{school.name}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{schoolPlace(school)}</p>
        </div>
        <OverallGrade grade={overall} className="h-16 w-16 text-3xl" />
      </header>
      <GradeList school={school} columns={2} />
      <footer className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <p className="text-sm text-muted-foreground">{facts.join(" · ")}</p>
        <Link
          to={`/schools/${school.id}`}
          className="-my-2 inline-flex min-h-11 items-center text-sm font-semibold text-secondary underline underline-offset-4 hover:text-foreground"
        >
          Open full profile
        </Link>
      </footer>
    </article>
  );
}
