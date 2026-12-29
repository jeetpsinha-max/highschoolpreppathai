import { Link } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Badge } from "@/components/ui/badge";
import { useUserPreferences, type UserPreferences } from "@/hooks/useUserPreferences";
import {
  Target, MessageSquare, FileText, TrendingUp, Brain, Wand2, ArrowRight,
  DollarSign, MapPin, Mail, Calendar, PenLine
} from "lucide-react";

interface ToolDef {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  /** Where the tool lives, when that isn't /ai-tools/{id} */
  path?: string;
  category: string;
  isNew?: boolean;
}

const tools: ToolDef[] = [
  // Discovery & Matching
  {
    id: "school-matcher",
    title: "AI School Matcher",
    description: "Answer questions about your preferences and get personalized Reach, Target, and Safety school lists.",
    icon: Target,
    category: "Discovery",
  },
  {
    id: "school-generator",
    title: "AI School Generator",
    description: "Describe your ideal school and we'll find the 10 closest real matches.",
    icon: Wand2,
    category: "Discovery",
  },
  // Preparation
  {
    id: "ssat",
    title: "SSAT Practice",
    description: "Practice questions with explanations. Track scores and identify weak areas.",
    icon: Brain,
    category: "Preparation",
  },
  {
    id: "interview",
    title: "Interview Coach",
    description: "Practice with AI-generated questions, get feedback on clarity and confidence.",
    icon: MessageSquare,
    category: "Preparation",
  },
  {
    id: "improve",
    path: "/ai-tools/improve-chances",
    title: "Improve Your Chances",
    description: "Get strategic insights: what schools value, recommended activities, and timelines.",
    icon: TrendingUp,
    category: "Preparation",
  },
  // Application
  {
    id: "assistant",
    title: "Application Assistant",
    description: "Essay brainstorming, draft improvement, activity lists, resumes, and email templates.",
    icon: FileText,
    category: "Application",
  },
  {
    id: "essay-coach",
    title: "Essay Coach",
    description: "AI feedback on your own draft: what works, what to work on, and which lines to look at again.",
    icon: PenLine,
    category: "Application",
    isNew: true,
  },
  {
    id: "parent-letters",
    path: "/parent-letter-writer",
    title: "Parent Letter Writer",
    description: "Generate polished recommendation requests, thank-you notes, follow-ups, and aid appeals.",
    icon: Mail,
    category: "Application",
    isNew: true,
  },
  // Planning
  {
    id: "timeline",
    path: "/timeline",
    title: "Admissions Timeline",
    description: "Get a personalized month-by-month preparation plan based on your target schools.",
    icon: Calendar,
    category: "Planning",
    isNew: true,
  },
  {
    id: "visit-prep",
    path: "/ai-tools/school-visit",
    title: "School Visit Prep",
    description: "Get personalized questions, checklists, and observation tips for campus visits.",
    icon: MapPin,
    category: "Planning",
    isNew: true,
  },
  {
    id: "financial-aid",
    title: "Financial Aid Planner",
    description: "Work out what a school would cost you, see what schools say about aid, and know what to do next.",
    icon: DollarSign,
    category: "Planning",
    isNew: true,
  },
];

const categories = ["Discovery", "Preparation", "Application", "Planning"];

function getRecommendedToolIds(prefs: UserPreferences | null | undefined): string[] {
  if (!prefs?.onboarding_completed) return [];
  const recs: string[] = [];
  if (prefs.test_prep_status === "not_started" || prefs.test_prep_status === "studying") recs.push("ssat");
  if (prefs.priorities?.includes("Financial aid")) recs.push("financial-aid");
  if (prefs.priorities?.includes("College placement")) recs.push("improve");
  if (!prefs.application_year) recs.push("school-matcher");
  // Always-useful for onboarded users
  recs.push("timeline", "improve");
  // Grade-specific nudges
  if (prefs.grade_level === "8th" || prefs.grade_level === "9th") recs.push("school-matcher", "ssat");
  if (prefs.grade_level === "10th" || prefs.grade_level === "11th") recs.push("interview", "assistant");
  if (prefs.grade_level === "12th") recs.push("assistant", "financial-aid");
  return [...new Set(recs)];
}

export default function AITools() {
  const { preferences } = useUserPreferences();
  const recommended = getRecommendedToolIds(preferences);

  // Sort tools so recommended ones appear first within each category (subtle)
  const sortByRecommendation = (a: ToolDef, b: ToolDef) => {
    const aRec = recommended.includes(a.id) ? 1 : 0;
    const bRec = recommended.includes(b.id) ? 1 : 0;
    return bRec - aRec;
  };

  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <Navbar />

      <div className="container mx-auto px-4 py-8 md:py-12">
        <h1 className="text-3xl font-bold md:text-5xl">AI admissions tools</h1>
        <p className="mt-3 max-w-[60ch] text-lg text-muted-foreground">
          {preferences?.onboarding_completed
            ? `Sorted for your ${preferences.application_year ? `${preferences.application_year} ` : ""}applications. Suggested tools come first in each group.`
            : "From finding the right school to finishing the application, one tool for each step."}
        </p>

        {categories.map((category) => {
          const categoryTools = tools.filter((t) => t.category === category).sort(sortByRecommendation);
          return (
            <section key={category} className="mt-10 grid gap-x-10 md:grid-cols-[12rem_1fr]">
              <h2 className="mb-3 text-2xl font-bold">{category}</h2>
              <ul className="border-t">
                {categoryTools.map((tool) => (
                  <li key={tool.id} className="border-b">
                    <Link to={tool.path ?? `/ai-tools/${tool.id}`} className="group flex items-start gap-4 py-4">
                      <tool.icon className="mt-1 h-5 w-5 shrink-0 text-secondary" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <h3 className="flex flex-wrap items-center gap-2 text-xl font-bold">
                          <span className="group-hover:underline group-hover:underline-offset-4">{tool.title}</span>
                          {recommended.includes(tool.id) && <Badge variant="teal">Suggested for you</Badge>}
                          {tool.isNew && <Badge variant="outline">New</Badge>}
                        </h3>
                        <p className="mt-1 max-w-[65ch] text-muted-foreground">{tool.description}</p>
                      </div>
                      <ArrowRight className="mt-1 h-5 w-5 shrink-0 text-secondary transition-transform duration-150 group-hover:translate-x-1 group-active:translate-x-1" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      <Footer />
    </div>
  );
}
