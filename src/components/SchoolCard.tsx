import { Link } from "react-router-dom";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SaveSchoolButton } from "@/components/SaveSchoolButton";
import { GradeGrid, OverallGrade } from "@/components/ReportCard";
import { calculateOverallGrade } from "@/lib/grading";
import { schoolPlace, tuitionText } from "@/lib/schoolText";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { scoreSchoolForUser } from "@/lib/personalization";
import type { School } from "@/types/school";

/** What kind of school it is, from the fields and the words in its notes. */
function schoolKind(school: School): string {
  const notes = school.notes ?? "";
  return [
    school.type,
    school.boarding ? "Boarding" : null,
    school.size,
    school.competitiveness,
    notes.includes("girls") ? "Girls" : null,
    notes.includes("boys") ? "Boys" : null,
    ...["Catholic", "Quaker", "Jesuit", "STEM"].filter((w) => notes.includes(w)),
  ].filter(Boolean).join(" · ");
}

export function SchoolCard({ school }: { school: School }) {
  const { preferences } = useUserPreferences();
  const match = scoreSchoolForUser(school, preferences);
  const checked = school.verification_status === "web_verified" || school.verification_status === "partially_verified";

  const facts = [
    ["Tuition", tuitionText(school.tuition)],
    ["Accepted", school.acceptance_rate != null ? `${Math.round(school.acceptance_rate)}%` : null],
    ["Students", school.enrollment != null ? school.enrollment.toLocaleString() : null],
  ].filter((f): f is [string, string] => f[1] != null);

  return (
    <Card className="flex h-full flex-col p-4 transition-colors hover:border-muted-foreground">
      <div className="flex items-start gap-3">
        {school.image_url && (
          <img
            src={school.image_url}
            alt=""
            width={48}
            height={48}
            loading="lazy"
            className="h-12 w-12 shrink-0 rounded-md object-cover"
            onError={(e) => { e.currentTarget.style.display = "none"; }}
          />
        )}
        <div className="min-w-0 flex-1">
          <h2 className="line-clamp-2 text-lg font-bold leading-snug">
            <Link to={`/schools/${school.id}`} className="hover:underline">{school.name}</Link>
          </h2>
          <p className="text-sm text-muted-foreground">{schoolPlace(school)}</p>
        </div>
        <OverallGrade grade={calculateOverallGrade(school)} />
      </div>

      <p className="mt-3 text-sm text-muted-foreground">{schoolKind(school)}</p>

      {match.isMatch && (
        <p className="mt-2 rounded-md bg-accent px-3 py-2 text-sm text-accent-foreground">
          <span className="font-semibold">Fits you:</span> {match.reasons.slice(0, 3).join(", ")}
        </p>
      )}

      {facts.length > 0 && (
        <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {facts.map(([label, value]) => (
            <div key={label} className="flex items-baseline gap-1.5 text-sm">
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mb-4 mt-3">
        <GradeGrid school={school} />
        {checked && (
          <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
            {school.verification_status === "web_verified" ? "Facts checked against the web" : "Some facts checked against the web"}
          </p>
        )}
      </div>

      <div className="mt-auto flex items-center gap-2">
        <Button asChild className="flex-1">
          <Link to={`/schools/${school.id}`}>View profile</Link>
        </Button>
        <SaveSchoolButton schoolId={school.id} />
        {school.website && (
          <Button asChild variant="outline" size="icon">
            <a
              href={school.website}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit the ${school.name} website (opens in a new tab)`}
            >
              <ExternalLink />
            </a>
          </Button>
        )}
      </div>
    </Card>
  );
}
