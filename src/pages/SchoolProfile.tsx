import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useSchool } from "@/hooks/useSchools";
import { useEnhancedGrades } from "@/hooks/useEnhancedGrades";
import { calculateOverallGrade } from "@/lib/grading";
import { applyMeta, metaFor } from "@/lib/pageMeta";
import { schoolPlace } from "@/lib/schoolText";
import { GradeList, OverallGrade } from "@/components/ReportCard";
import { SaveSchoolButton } from "@/components/SaveSchoolButton";
import { AskAdmissionsChat } from "@/components/AskAdmissionsChat";
import { EnhancedGradesPanel } from "@/components/EnhancedGradesPanel";
import { SportsOverviewPanel } from "@/components/SportsOverviewPanel";
import { VerifiedStatsGrid, DataVerificationBadge } from "@/components/DataProvenance";
import { 
  MapPin, 
  ExternalLink, 
  GraduationCap, 
  Users, 
  Home, 
  Building, 
  ArrowLeft, 
  Loader2,
  TrendingUp,
  BookOpen,
  Sparkles,
  CheckCircle2,
  Trophy,
  Building2,
  BedDouble,
  Palette,
  Users2,
  Globe,
  Award,
  Wrench,
  GraduationCap as Faculty,
  Star
} from "lucide-react";

export default function SchoolProfile() {
  const { id } = useParams<{ id: string }>();
  const { data: school, isLoading, error } = useSchool(id || "");
  const { 
    enhancedData, 
    isLoading: isEnhancing, 
    isCached, 
    fetchEnhancedGrades 
  } = useEnhancedGrades(id || "", school?.name || "");

  useEffect(() => {
    const path = `/schools/${id}`;
    if (!school) {
      applyMeta({ ...metaFor(path), hidden: !isLoading }, path);
      return;
    }
    const place = schoolPlace(school);
    applyMeta({
      title: `${school.name}${place ? `, ${place}` : ""} | PrepPath`,
      description: `${school.name}${place ? ` in ${place}` : ""}: grades by category, tuition, admissions and sports programs.`,
    }, path);
  }, [id, school, isLoading]);

  const getCompetitivenessColor = (level: string | null) => {
    switch (level) {
      case "Highly Selective": return "competitive";
      case "Selective": return "teal";
      default: return "secondary";
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !school) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center px-4">
          <GraduationCap className="h-16 w-16 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">School not found</h1>
          <p className="text-muted-foreground mb-6">The school you're looking for doesn't exist or has been removed.</p>
          <Link to="/schools">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Schools
            </Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  // Parse notes for additional info
  const notes = school.notes?.toLowerCase() || "";
  const isGirlsOnly = notes.includes("girls");
  const isBoysOnly = notes.includes("boys");
  const isReligious = notes.includes("catholic") || notes.includes("jesuit") || notes.includes("quaker") || notes.includes("christian");
  const hasLDSupport = notes.includes("ld") || notes.includes("learning diff");
  const isSTEM = notes.includes("stem") || notes.includes("science") || notes.includes("tech");
  const isArts = notes.includes("arts") || notes.includes("performing") || notes.includes("visual");

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <div className="border-b bg-card">
          <div className="container mx-auto px-4 py-8 md:py-12">
            <Link to="/schools" className="mb-4 inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to schools
            </Link>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div>
                <div className="mb-4 flex items-start gap-4">
                  <OverallGrade grade={calculateOverallGrade(school)} className="h-16 w-16 text-3xl" />
                  <div>
                    <h1 className="text-3xl font-bold leading-tight md:text-5xl">{school.name}</h1>
                    <p className="mt-1 text-lg text-muted-foreground">{schoolPlace(school)}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {school.competitiveness && (
                    <Badge variant={getCompetitivenessColor(school.competitiveness)} className="text-sm">
                      {school.competitiveness}
                    </Badge>
                  )}
                  {school.boarding && (
                    <Badge variant="boarding" className="text-sm">
                      <Home className="h-3.5 w-3.5 mr-1" />
                      Boarding
                    </Badge>
                  )}
                  {school.type && (
                    <Badge variant="outline" className="text-sm">
                      <Building className="h-3.5 w-3.5 mr-1" />
                      {school.type}
                    </Badge>
                  )}
                  {school.size && (
                    <Badge variant="outline" className="text-sm">
                      <Users className="h-3.5 w-3.5 mr-1" />
                      {school.size}
                    </Badge>
                  )}
                  {isGirlsOnly && <Badge variant="girls-only">Girls Only</Badge>}
                  {isBoysOnly && <Badge variant="secondary">Boys Only</Badge>}
                  {isReligious && <Badge variant="religious">Religious</Badge>}
                  {hasLDSupport && <Badge variant="outline">LD Support</Badge>}
                  {isSTEM && <Badge variant="outline">STEM Focus</Badge>}
                  {isArts && <Badge variant="outline">Arts Focus</Badge>}
                  <DataVerificationBadge school={school} />
                </div>
              </div>
              
              <div className="flex shrink-0 flex-col sm:flex-row gap-3">
                <SaveSchoolButton schoolId={school.id} variant="full" />
                {school.website && (
                  <Button asChild variant="outline">
                    <a href={school.website} target="_blank" rel="noopener noreferrer">
                      <ExternalLink aria-hidden="true" />
                      Visit website
                    </a>
                  </Button>
                )}
                <Button asChild>
                  <Link to={`/ai-tools/improve-chances?school=${school.id}`}>
                    <TrendingUp aria-hidden="true" />
                    Improve your chances
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-4 py-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Quick Facts */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5" />
                    School Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Location</div>
                      <div className="font-medium">{school.city}, {school.state}</div>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Admission Type</div>
                      <div className="font-medium">{school.admission_type || "Not specified"}</div>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">School Size</div>
                      <div className="font-medium">{school.size || "Not specified"}</div>
                    </div>
                    <div className="p-4 bg-muted/30 rounded-lg">
                      <div className="text-sm text-muted-foreground mb-1">Boarding</div>
                      <div className="font-medium">{school.boarding ? "Yes, offers boarding" : "Day school only"}</div>
                    </div>
                  </div>

                  <div className="mt-6 pt-6 border-t">
                    <VerifiedStatsGrid school={school} />
                  </div>
                  

                  
                  {school.notes && (
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-2">Additional Information</div>
                      <p className="text-foreground">{school.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Sports Programs Overview */}
              <SportsOverviewPanel 
                sportsPrograms={enhancedData?.sportsPrograms || []}
                isLoading={isEnhancing}
                onRefresh={() => fetchEnhancedGrades(true)}
                isCached={isCached}
              />

              {/* AI Insights */}
              <Card className="bg-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    AI-written notes
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h3 className="font-semibold mb-2">What This School Excels At</h3>
                    <div className="space-y-2">
                      {school.competitiveness === "Highly Selective" && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">Rigorous academic environment that prepares students for top universities</span>
                        </div>
                      )}
                      {school.boarding && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">Immersive residential experience fostering independence and community</span>
                        </div>
                      )}
                      {isSTEM && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">Strong STEM curriculum with hands-on learning opportunities</span>
                        </div>
                      )}
                      {isArts && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">Dedicated arts programs nurturing creative expression</span>
                        </div>
                      )}
                      {hasLDSupport && (
                        <div className="flex items-start gap-2">
                          <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                          <span className="text-sm text-muted-foreground">Specialized support for students with learning differences</span>
                        </div>
                      )}
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="h-4 w-4 text-secondary mt-0.5 shrink-0" />
                        <span className="text-sm text-muted-foreground">Strong college counseling and preparation support</span>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2">Student Experience Overview</h3>
                    <p className="text-sm text-muted-foreground">
                      {school.size === "Small" 
                        ? "As a smaller school, students often enjoy close-knit relationships with teachers and personalized attention. Class sizes are typically smaller, allowing for more discussion-based learning."
                        : school.size === "Large"
                        ? "As a larger school, students have access to a wide variety of courses, clubs, and extracurricular activities. The diverse community offers many opportunities to find your niche."
                        : "Students at this school experience a balance of academic rigor and extracurricular opportunities, with access to various programs and a supportive community."
                      }
                      {school.boarding && " The boarding experience adds a unique dimension of independence, with students living and learning together in a 24/7 educational environment."}
                    </p>
                  </div>

                  <Separator />

                  <div>
                    <h3 className="font-semibold mb-2">Is This School a Good Fit for You?</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      This school might be ideal if you:
                    </p>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
                      <li>Are looking for a {school.competitiveness?.toLowerCase() || "quality"} academic environment</li>
                      <li>{school.boarding ? "Want an immersive boarding experience" : "Prefer to live at home while attending school"}</li>
                      <li>Thrive in a {school.size?.toLowerCase() || "supportive"} school community</li>
                      {isReligious && <li>Value faith-based education and community</li>}
                      {isGirlsOnly && <li>Prefer an all-girls learning environment</li>}
                      {isBoysOnly && <li>Prefer an all-boys learning environment</li>}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Link to={`/ai-tools/improve-chances?school=${school.id}`} className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <TrendingUp className="mr-2 h-4 w-4" />
                      Improve Your Chances
                    </Button>
                  </Link>
                  <Link to="/ai-tools/school-matcher" className="block">
                    <Button variant="outline" className="w-full justify-start">
                      <GraduationCap className="mr-2 h-4 w-4" />
                      Find similar schools
                    </Button>
                  </Link>
                  {school.website && (
                    <a href={school.website} target="_blank" rel="noopener noreferrer" className="block">
                      <Button variant="outline" className="w-full justify-start">
                        <ExternalLink className="mr-2 h-4 w-4" />
                        School Website
                      </Button>
                    </a>
                  )}
                </CardContent>
              </Card>

              {/* Report card */}
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle>Report card</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    Overall {calculateOverallGrade(school)}, the average of the grades below.
                  </p>
                </CardHeader>
                <CardContent>
                  <GradeList school={school} />
                </CardContent>
              </Card>

              {/* Enhanced Grades Panel */}
              <EnhancedGradesPanel school={school} />

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">At a Glance</CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Competitiveness</dt>
                      <dd className="font-medium">{school.competitiveness || "N/A"}</dd>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Type</dt>
                      <dd className="font-medium">{school.type || "N/A"}</dd>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Size</dt>
                      <dd className="font-medium">{school.size || "N/A"}</dd>
                    </div>
                    <Separator />
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">Boarding</dt>
                      <dd className="font-medium">{school.boarding ? "Yes" : "No"}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
      
      <Footer />

      {/* Ask Admissions Chat Widget */}
      <AskAdmissionsChat school={school} />
    </div>
  );
}
