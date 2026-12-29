import { useDeferredValue, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ReportCard } from "@/components/ReportCard";
import { RecommendedSchools } from "@/components/RecommendedSchools";
import { OnboardingNextStepCTA } from "@/components/OnboardingNextStepCTA";
import { useAuth } from "@/hooks/useAuth";
import { useSchools } from "@/hooks/useSchools";
import { useUserPreferences } from "@/hooks/useUserPreferences";
import { calculateOverallGrade } from "@/lib/grading";
import { PopNumber, RevealText, Tilt } from "@/components/Motion";
import { bestMatch, schoolOfTheDay } from "@/lib/schoolText";

const tools = [
  { title: "School finder", link: "/schools", description: "Filter by state, size, tuition, boarding and any grade." },
  { title: "Sports rankings", link: "/sports-rankings", description: "Compare athletic programs by sport, state and conference." },
  { title: "AI matcher", link: "/ai-tools/school-matcher", description: "Answer a few questions and get reach, target and safety schools." },
  { title: "Interview coach", link: "/ai-tools/interview", description: "Practice admission questions and get feedback on each answer." },
  { title: "Application assistant", link: "/ai-tools/assistant", description: "Brainstorm essays, activity lists, resumes and emails." },
  { title: "SSAT practice", link: "/ai-tools/ssat", description: "Work through practice questions with an explanation for each one." },
];

const steps = [
  { title: "Build your profile", description: "Add your grade, GPA, test scores, sports and what you want in a school." },
  { title: "See your matches", description: "The matcher compares schools with your profile and lists the closest fits." },
  { title: "Prepare and apply", description: "Work on essays, interviews and the SSAT, and keep track of each application." },
];

/** Search box with a live report card: the card follows what is typed, and starts on a school of the day. */
function LookUp() {
  const navigate = useNavigate();
  const { data: schools, isLoading } = useSchools();
  const [typed, setTyped] = useState("");
  const query = useDeferredValue(typed);

  const today = useMemo(() => schoolOfTheDay(schools ?? [], new Date()), [schools]);
  const found = useMemo(() => bestMatch(schools ?? [], query), [schools, query]);
  const looking = query.trim().length >= 2;
  const shown = found ?? today;

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = typed.trim();
    navigate(q ? `/schools?search=${encodeURIComponent(q)}` : "/schools");
  };

  return (
    <section className="on-navy bg-primary text-primary-foreground">
      <div className="container mx-auto grid gap-8 px-4 py-10 md:py-16 lg:grid-cols-[1fr_minmax(0,32rem)] lg:items-start lg:gap-14">
        <div className="lg:pt-6">
          <h1 className="text-4xl sm:max-w-[14ch] font-bold leading-[1.05] sm:text-5xl lg:text-6xl"><RevealText text={"Find your best\u2011fit high school"} /></h1>
          <p className="mt-4 max-w-[46ch] text-lg text-primary-foreground/85">
            Look up the grades for 1,750+ private, boarding, magnet and selective public schools, then get help applying.
          </p>

          <form onSubmit={submit} role="search" className="mt-7 max-w-xl">
            <label htmlFor="look-up" className="mb-2 block font-semibold">School, city or state</label>
            <div className="flex gap-2">
              <Input
                id="look-up"
                type="search"
                autoComplete="off"
                enterKeyHint="search"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                className="h-12 border-transparent text-foreground"
              />
              <Button type="submit" size="lg" variant="outline" className="border-transparent px-5 text-foreground">
                <Search aria-hidden="true" />
                Search
              </Button>
            </div>
          </form>

          <p className="mt-6 text-primary-foreground/85">
            Not sure where to start?{" "}
            <Link to="/auth" className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4">
              Get matched free
            </Link>
          </p>
        </div>

        <div aria-live="polite" aria-atomic="true">
          {isLoading ? (
            <Skeleton className="h-[26rem] w-full bg-white/15" />
          ) : shown ? (
            <Tilt>
              {/* Another school turns the card over */}
              <div key={shown.id} className="card-turn">
                <ReportCard
                  school={shown}
                  caption={found ? "Closest match to your search" : looking ? "No school by that name yet, so here is today's" : "School of the day"}
                />
              </div>
            </Tilt>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/** What the grades look like across every school, counted from the live list. Each bar opens that list. */
function GradeSpread() {
  const { data: schools } = useSchools();
  const rows = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of schools ?? []) {
      const letter = calculateOverallGrade(s)[0];
      if (/[A-F]/.test(letter)) counts.set(letter, (counts.get(letter) ?? 0) + 1);
    }
    return ["A", "B", "C", "D", "F"].filter((l) => counts.has(l)).map((letter) => ({ letter, count: counts.get(letter)! }));
  }, [schools]);

  const total = rows.reduce((n, r) => n + r.count, 0);
  if (!total) return null;
  const most = Math.max(...rows.map((r) => r.count));
  const states = new Set((schools ?? []).map((s) => s.state).filter(Boolean)).size;
  const boarding = (schools ?? []).filter((s) => s.boarding).length;
  const fill: Record<string, string> = { A: "bg-emerald-700", B: "bg-blue-700", C: "bg-amber-700", D: "bg-orange-700", F: "bg-red-700" };

  return (
    <section className="border-b bg-card">
      <div className="container mx-auto grid gap-8 px-4 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-16">
        <div>
          <h2 className="text-3xl font-bold">How schools grade out</h2>
          <p className="mt-3 max-w-[42ch] text-muted-foreground">
            Each overall grade is the average of a school's category grades, such as academics, sports and campus.
          </p>
          <p className="mt-3 text-muted-foreground">
            <span className="font-semibold tabular-nums text-foreground">{boarding.toLocaleString()}</span> of these schools offer boarding, across{" "}
            <span className="font-semibold tabular-nums text-foreground">{states}</span> states and territories.
          </p>
        </div>
        <dl className="space-y-3 self-center">
          {rows.map(({ letter, count }) => (
            <div key={letter} className="grid grid-cols-[2rem_1fr_7rem] items-center gap-3">
              <dt className="font-display text-2xl font-bold leading-none">{letter}</dt>
              <dd className="contents">
                <span className="block h-6 rounded-sm bg-muted" aria-hidden="true">
                  <span className={`bar-in block h-full rounded-sm ${fill[letter]}`} style={{ width: `${Math.max(1, (count / most) * 100)}%` }} />
                </span>
                <span className="text-sm tabular-nums text-muted-foreground"><PopNumber value={count.toLocaleString()} /> {count === 1 ? "school" : "schools"}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export default function Index() {
  const { user } = useAuth();
  const { preferences } = useUserPreferences();

  /* Signed in and set up: straight to their own work */
  if (user && preferences?.onboarding_completed) {
    return (
      <div className="min-h-screen bg-background pb-16 md:pb-0">
        <Navbar />
        <section className="on-navy bg-primary py-10 text-primary-foreground md:py-14">
          <div className="container mx-auto px-4">
            <h1 className="text-4xl font-bold md:text-5xl">Welcome back</h1>
            <p className="mt-3 max-w-[50ch] text-lg text-primary-foreground/85">
              Your school list, essays and interview practice are where you left them.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="outline" className="border-transparent text-foreground">
                <Link to="/dashboard">Go to dashboard <ArrowRight aria-hidden="true" /></Link>
              </Button>
              <Button asChild size="lg" className="border border-white/50 hover:bg-white/10">
                <Link to="/schools">Browse schools</Link>
              </Button>
            </div>
          </div>
        </section>
        <div className="container mx-auto px-4 py-10">
          <OnboardingNextStepCTA />
          <RecommendedSchools />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-16 md:pb-0">
      <Navbar />
      <main>
        <LookUp />
        <GradeSpread />

        <section className="container mx-auto px-4 py-12 md:py-16">
          <h2 className="text-3xl font-bold">What you can do here</h2>
          <ul className="mt-6 grid border-t sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {tools.map((tool) => (
              <li key={tool.title} className="border-b">
                <Link to={tool.link} className="group block h-full py-5">
                  <h3 className="flex items-center justify-between gap-3 text-xl font-bold group-hover:underline group-hover:underline-offset-4">
                    {tool.title}
                    <ArrowRight className="h-5 w-5 shrink-0 text-secondary transition-transform duration-150 group-hover:translate-x-1 group-active:translate-x-1" aria-hidden="true" />
                  </h3>
                  <p className="mt-1 text-muted-foreground">{tool.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-t bg-card">
          <div className="container mx-auto grid gap-8 px-4 py-12 md:grid-cols-[1fr_1.4fr] md:gap-14 md:py-16">
            <div>
              <h2 className="text-3xl font-bold">How it works</h2>
              <p className="mt-3 max-w-[42ch] text-muted-foreground">
                Make a free account to get matched and keep track of your applications. No credit card required.
              </p>
              <Button asChild size="lg" variant="secondary" className="mt-6">
                <Link to="/auth?mode=signup">Get started free</Link>
              </Button>
            </div>
            <ol className="border-t">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4 border-b py-4">
                  <span className="w-6 shrink-0 font-display text-xl font-bold text-secondary" aria-hidden="true">{i + 1}</span>
                  <div>
                    <h3 className="text-xl font-bold">{step.title}</h3>
                    <p className="mt-1 text-muted-foreground">{step.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
