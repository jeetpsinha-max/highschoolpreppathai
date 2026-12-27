import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, GraduationCap, Plus, Trash2 } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { useToast } from "@/hooks/use-toast";
import { DrawnCheck, PopNumber } from "@/components/Motion";
import { confetti } from "@/lib/motion";
import { type Application, type Category, type Status, isSent, loadApplications, nextDeadline, saveApplications, shortDate, today } from "@/lib/applications";

export default function ApplicationTracker() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [apps, setApps] = useState<Application[]>(() => loadApplications());
  const [kept, setKept] = useState(true);
  const [newSchool, setNewSchool] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("Target");
  const [newDeadline, setNewDeadline] = useState("");

  const change = (next: Application[]) => {
    setApps(next);
    setKept(saveApplications(next));
  };

  const handleAddSchool = (e: React.FormEvent) => {
    e.preventDefault();
    const schoolName = newSchool.trim();
    if (!schoolName) return;
    change([...apps, { id: `app-${Date.now()}`, schoolName, category: newCategory, deadline: newDeadline, status: "Not Started" }]);
    setNewSchool("");
    setNewDeadline("");
    toast({ title: "Application added", description: newDeadline ? `${schoolName} is due ${shortDate(newDeadline)}.` : `${schoolName} is on your list.` });
  };

  const handleDelete = (id: string) => change(apps.filter((a) => a.id !== id));

  const updateStatus = (id: string, status: Status) => {
    change(apps.map((a) => (a.id === id ? { ...a, status } : a)));
    if (status === "Accepted") {
      const card = document.getElementById(id)?.getBoundingClientRect();
      confetti(card ? card.left + card.width / 2 : innerWidth / 2, card ? card.top + 20 : innerHeight / 2, ["#0f766e", "#1a3a5c", "#b45309", "#b91c1c"]);
    }
  };

  const next = nextDeadline(apps);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />

      <main className="flex-grow container mx-auto px-4 py-8 max-w-5xl">
        <Button variant="ghost" onClick={() => navigate("/ai-tools")} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to AI Tools
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Boarding School Application Tracker</h1>
          <p className="text-muted-foreground mt-1 max-w-2xl mx-auto">
            Keep each school, its deadline and how far along you are in one place.
          </p>
        </div>

        {/* Top Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-primary/5 border-primary/30">
            <CardContent className="p-4">
              <span className="text-sm text-muted-foreground">Total Applications</span>
              <div className="text-3xl font-bold text-primary mt-1"><PopNumber value={apps.length} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-sm text-muted-foreground">Accepted</span>
              <div className="text-3xl font-bold text-green-700 dark:text-green-700 mt-1"><PopNumber value={apps.filter((a) => a.status === "Accepted").length} /></div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-sm text-muted-foreground">Submitted</span>
              <div className="text-3xl font-bold text-secondary mt-1">
                <PopNumber value={apps.filter(isSent).length} /> / {apps.length}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <span className="text-sm text-muted-foreground">Next Deadline</span>
              <div className={`text-2xl font-bold tabular-nums mt-1 ${next ? "text-amber-700" : "text-muted-foreground"}`}>{next ? shortDate(next) : "None yet"}</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Applications Table (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" /> Active Applications
            </h2>

            {apps.length === 0 && (
              <Card>
                <CardContent className="p-6 text-center">
                  <p className="font-semibold text-foreground">No applications yet</p>
                  <p className="text-sm text-muted-foreground mt-1">Add the first school you're applying to, and its deadline if you know it.</p>
                </CardContent>
              </Card>
            )}

            {apps.map((app) => (
              <Card key={app.id} id={app.id}>
                <CardContent className="p-5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-foreground">{app.schoolName}</h3>
                        {isSent(app) && <DrawnCheck className="text-green-700" />}
                        <Badge
                          variant="outline"
                          className={
                            app.category === "Reach"
                              ? "border-amber-500 text-amber-700"
                              : app.category === "Safety"
                              ? "border-green-500 text-green-700"
                              : "border-primary text-primary"
                          }
                        >
                          {app.category}
                        </Badge>
                      </div>

                      <p className="text-xs text-muted-foreground mt-2 tabular-nums">
                        {!app.deadline ? "No deadline set" : app.deadline < today() && !isSent(app) ? `Deadline passed: ${shortDate(app.deadline)}` : `Deadline: ${shortDate(app.deadline)}`}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      {/* Status Selector */}
                      <Select value={app.status} onValueChange={(val) => updateStatus(app.id, val as Status)}>
                        <SelectTrigger className="w-[150px] text-xs" aria-label={`Status of ${app.schoolName}`}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Not Started">Not Started</SelectItem>
                          <SelectItem value="Essay Drafting">Essay Drafting</SelectItem>
                          <SelectItem value="Interview Completed">Interview Done</SelectItem>
                          <SelectItem value="Submitted">Submitted</SelectItem>
                          <SelectItem value="Accepted">Accepted</SelectItem>
                        </SelectContent>
                      </Select>

                      <Button variant="ghost" size="icon" aria-label={`Remove ${app.schoolName}`} onClick={() => handleDelete(app.id)}>
                        <Trash2 className="h-4 w-4 text-muted-foreground hover:text-red-700" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}

            <p className="text-sm text-muted-foreground">
              {kept ? "Your list is saved in this browser only." : "This browser isn't letting us save your list, so it will be gone when you close the page."}{" "}
              Want to know what a school looks for? <Link to="/ai-tools/improve-chances" className="font-medium text-primary underline underline-offset-4">Improve your chances</Link>
            </p>
          </div>

          {/* Right Column: Add School Form (4 cols) */}
          <div className="lg:col-span-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Plus className="h-4 w-4 text-primary" /> Add a school
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleAddSchool} className="space-y-4 text-xs">
                  <div>
                    <label htmlFor="new-school" className="font-semibold text-muted-foreground">School name</label>
                    <Input
                      id="new-school"
                      placeholder="e.g. Phillips Exeter"
                      value={newSchool}
                      onChange={(e) => setNewSchool(e.target.value)}
                      className="mt-1"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="new-category" className="font-semibold text-muted-foreground">Category</label>
                    <Select value={newCategory} onValueChange={(val) => setNewCategory(val as Category)}>
                      <SelectTrigger id="new-category" className="mt-1">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Reach">Reach School</SelectItem>
                        <SelectItem value="Target">Target School</SelectItem>
                        <SelectItem value="Safety">Safety School</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label htmlFor="new-deadline" className="font-semibold text-muted-foreground">Deadline, if you know it</label>
                    <Input id="new-deadline" type="date" value={newDeadline} onChange={(e) => setNewDeadline(e.target.value)} className="mt-1" />
                  </div>

                  <Button type="submit" className="w-full mt-2">
                    Add school
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
