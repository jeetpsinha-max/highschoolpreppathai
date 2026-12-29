import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calculator, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { PopNumber } from "@/components/Motion";
import { AID_FACTS, AID_FACTS_READ, dollars, familyCost } from "@/lib/tuition";

const STEPS = [
  ["Ask for aid when you apply.", "Some schools have less to give, or none, if you ask in a later year."],
  ["Check each school's own deadline and form.", "The aid application is separate from the admission one, and its deadline can differ."],
  ["Gather your papers.", "Schools often ask for tax returns, W-2s, bank statements, and what you pay for housing."],
  ["Explain anything the forms don't show.", "A lost job or a medical bill is worth a letter to the aid office before they decide."],
  ["Send one application per household.", "If parents live apart, many schools ask each of them for their own."],
];

const QUESTIONS = [
  "Is your aid a grant, a loan, or both?",
  "Does asking for aid affect the admission decision?",
  "Do we apply again every year, and how much can the amount change?",
  "Which costs does aid cover besides tuition, like books, travel or a laptop?",
];

const money = (n: number) => `$${n.toLocaleString("en-US")}`;

export default function FinancialAidAdvisor() {
  const navigate = useNavigate();
  const [tuition, setTuition] = useState("");
  const [extras, setExtras] = useState("");
  const [grant, setGrant] = useState("");
  const [years, setYears] = useState("4");

  const cost = familyCost({ tuition: dollars(tuition), extras: dollars(extras), grant: dollars(grant), years: Number(years) });
  const fields = [
    { id: "aid-tuition", label: "Tuition for one year", hint: "From the school's website", value: tuition, set: setTuition },
    { id: "aid-extras", label: "Other costs for one year", hint: "Books, travel, fees", value: extras, set: setExtras },
    { id: "aid-grant", label: "Grant the school offered", hint: "Leave empty if you don't have an offer", value: grant, set: setGrant },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate("/ai-tools")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to AI Tools
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Financial Aid Planner</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl">
            Work out what a school would cost you, see what schools say about aid, and know what to do next. Only a school can tell you how much aid you'll get.
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Calculator className="h-5 w-5 text-primary" /> What you'd pay
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {fields.map((f) => (
                <div key={f.id}>
                  <Label htmlFor={f.id}>{f.label}</Label>
                  <Input id={f.id} inputMode="numeric" value={f.value} maxLength={12} onChange={(e) => f.set(e.target.value)} placeholder="$" aria-describedby={`${f.id}-hint`} className="mt-1.5 tabular-nums" />
                  <p id={`${f.id}-hint`} className="mt-1 text-sm text-muted-foreground">{f.hint}</p>
                </div>
              ))}
              <div>
                <Label htmlFor="aid-years">Years at the school</Label>
                <Select value={years} onValueChange={setYears}>
                  <SelectTrigger id="aid-years" className="mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {["1", "2", "3", "4"].map((y) => <SelectItem key={y} value={y}>{y === "1" ? "1 year" : `${y} years`}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4" aria-live="polite">
              {dollars(tuition) > 0 ? (
                <>
                  <dl className="flex flex-wrap gap-x-12 gap-y-4">
                    <div>
                      <dt className="text-sm text-muted-foreground">Each year</dt>
                      <dd className="text-3xl font-bold tabular-nums text-primary"><PopNumber value={money(cost.yearly)} /></dd>
                    </div>
                    <div>
                      <dt className="text-sm text-muted-foreground">{years === "1" ? "For 1 year" : `Over ${years} years`}</dt>
                      <dd className="text-3xl font-bold tabular-nums text-primary"><PopNumber value={money(cost.total)} /></dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-sm text-muted-foreground">This uses only the numbers you typed. Tuition and grants can change from year to year.</p>
                </>
              ) : (
                <p className="text-sm text-muted-foreground">Type in a school's tuition to see the cost.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <section aria-labelledby="aid-facts" className="mb-8">
          <h2 id="aid-facts" className="text-xl font-bold text-foreground">What three schools say about aid</h2>
          <p className="text-sm text-muted-foreground mt-1 mb-4">Read on each school's site on {AID_FACTS_READ}. Check the page before you rely on it.</p>
          <div className="grid gap-4 md:grid-cols-3">
            {AID_FACTS.map((s) => (
              <Card key={s.school} className="flex flex-col">
                <CardHeader className="pb-2"><CardTitle className="text-base">{s.school}</CardTitle></CardHeader>
                <CardContent className="flex flex-1 flex-col gap-3">
                  <ul className="list-disc space-y-1.5 pl-4 text-sm text-foreground">{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                  <a href={s.link} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex min-h-11 items-center gap-1 text-sm font-medium text-primary underline underline-offset-4">
                    See the school's page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="sr-only">for {s.school}</span>
                  </a>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        <div className="grid gap-8 md:grid-cols-2">
          <section aria-labelledby="aid-steps">
            <h2 id="aid-steps" className="text-xl font-bold text-foreground mb-4">What to do</h2>
            <ol className="list-decimal space-y-3 pl-5 text-sm">
              {STEPS.map(([what, why]) => <li key={what}><span className="font-semibold text-foreground">{what}</span> <span className="text-muted-foreground">{why}</span></li>)}
            </ol>
          </section>
          <section aria-labelledby="aid-questions">
            <h2 id="aid-questions" className="text-xl font-bold text-foreground mb-4">Questions for the aid office</h2>
            <ul className="list-disc space-y-3 pl-5 text-sm text-foreground">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
