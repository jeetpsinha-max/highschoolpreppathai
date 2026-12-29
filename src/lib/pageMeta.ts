import { pageName } from "@/lib/pageName";

/**
 * The address search engines and link previews should use. index.html, robots.txt and sitemap.xml spell it out
 * too, and a test checks that all four agree. Change it in every one when the site gets its own domain.
 */
export const SITE_URL = "https://highschoolpreppathai.lovable.app";

export interface PageMeta {
  title: string;
  description: string;
  /** Pages that hold someone's own data, or nothing worth finding, stay out of search results. */
  hidden?: boolean;
}

const HOME: PageMeta = {
  title: "PrepPath AI | Find Your Best-Fit Private High School",
  description: "Look up grades for 1,750+ private, boarding, magnet and selective public high schools, get matched, and prepare your application.",
};

/** Titles stay under about 60 characters and descriptions under about 155, so results show them whole. */
export const PAGE_META: Record<string, PageMeta> = {
  "/": HOME,
  "/schools": { title: "Find a High School: Search and Compare | PrepPath", description: "Search private, boarding, magnet and selective public high schools by name, city or state, and filter by grade, tuition, size and boarding." },
  "/schools/compare": { title: "Compare Schools | PrepPath", description: "See the schools you saved side by side.", hidden: true },
  "/sports-rankings": { title: "Prep School Sports Rankings | PrepPath", description: "Compare high school athletic programs by sport, state and conference, and see where notable athletes went to school." },
  "/ai-tools": { title: "AI Tools for Private School Admissions | PrepPath", description: "Tools for each step of applying to private high school: school matching, SSAT practice, interviews, essays, timelines and financial aid." },
  "/ai-tools/school-matcher": { title: "AI School Matcher: Reach, Target, Safety | PrepPath", description: "Answer questions about your grades, interests and budget and get a list of reach, target and safety high schools." },
  "/ai-tools/school-generator": { title: "Describe Your Ideal High School | PrepPath", description: "Describe the high school you want in your own words and see the ten closest real matches." },
  "/ai-tools/interview": { title: "Private School Interview Practice | PrepPath", description: "Practice high school admission interview questions and get feedback on clarity, confidence and structure." },
  "/ai-tools/improve-chances": { title: "Improve Your Admission Chances | PrepPath", description: "Pick a target high school and get a plan: what the school values, activities to consider, and a timeline." },
  "/ai-tools/assistant": { title: "Application Help: Essays and Activities | PrepPath", description: "Help with private high school applications: essay ideas, draft feedback, activity lists, resumes and emails." },
  "/ai-tools/ssat": { title: "SSAT Practice Questions | PrepPath", description: "Practice SSAT questions by section, with an explanation for each answer." },
  "/ai-tools/essay-coach": { title: "Admission Essay Coach | PrepPath", description: "Get AI feedback on your private high school application essay: what works, what to work on, and which lines to look at again." },
  "/ai-tools/application-tracker": { title: "Application Tracker | PrepPath", description: "Keep track of high school applications and their deadlines.", hidden: true },
  "/ai-tools/social-scripts": { title: "Social Media Scripts | PrepPath", description: "Captions and scripts for sharing your high school application journey.", hidden: true },
  "/ai-tools/financial-aid": { title: "Private School Financial Aid Planner | PrepPath", description: "Work out what a private high school would cost your family, see what schools say about aid, and know what to do next." },
  "/ai-tools/school-visit": { title: "Campus Visit Checklist and Questions | PrepPath", description: "Prepare for a high school campus visit with a checklist, questions to ask, and things to look for." },
  "/about": { title: "About PrepPath", description: "PrepPath was made by a high school sophomore to help students and families through private high school admissions." },
  "/contact": { title: "Contact PrepPath", description: "Ask a question or send feedback about PrepPath." },
  "/pilot-program": { title: "Join the Pilot Program | PrepPath", description: "Families can join the PrepPath pilot, use the AI tools for free, and help shape the site." },
  "/beta-for-schools": { title: "Free Pilot for Middle Schools | PrepPath", description: "Middle schools can join a free pilot and give their students tools for high school admissions." },
  "/auth": { title: "Sign In or Create an Account | PrepPath", description: "Sign in to PrepPath or make a free account.", hidden: true },
};

function sportName(slug: string): string {
  let text = slug;
  try { text = decodeURIComponent(slug); } catch { /* keep it as written */ }
  return text.replace(/-/g, " ").replace(/[^\p{L}\p{N}& ]/gu, "").trim().slice(0, 30).replace(/(^|\s)\p{L}/gu, (c) => c.toUpperCase());
}

/** What a page is called in search results. School profiles set their own once the school has loaded. */
export function metaFor(pathname: string): PageMeta {
  const page = pageName(pathname);
  if (page === "/sports-rankings/:sport") {
    const sport = sportName(pathname.split("/")[2] ?? "");
    return { title: `High School ${sport} Rankings | PrepPath`, description: `See how high school ${sport.toLowerCase()} programs are graded, by school and state.` };
  }
  if (page === "/schools/:id") return { title: "School Profile | PrepPath", description: "Grades, tuition, admissions and sports for one high school." };
  return PAGE_META[page] ?? { title: page === "unknown page" ? "Page Not Found | PrepPath" : "PrepPath AI", description: HOME.description, hidden: true };
}

function setTag(selector: string, make: () => HTMLElement, attribute: string, value: string) {
  let tag = document.head.querySelector<HTMLElement>(selector);
  if (!tag) { tag = make(); document.head.appendChild(tag); }
  tag.setAttribute(attribute, value);
}

/** Updates the tags index.html already has, so a page never ends up with two descriptions or two addresses. */
export function applyMeta(meta: PageMeta, pathname: string) {
  const url = SITE_URL + (pathname === "/" ? "/" : pathname.replace(/\/+$/, ""));
  const metaTag = (key: "name" | "property", id: string, content: string) =>
    setTag(`meta[${key}="${id}"]`, () => { const m = document.createElement("meta"); m.setAttribute(key, id); return m; }, "content", content);

  document.title = meta.title;
  metaTag("name", "description", meta.description);
  metaTag("name", "robots", meta.hidden ? "noindex" : "index, follow");
  metaTag("property", "og:title", meta.title);
  metaTag("property", "og:description", meta.description);
  metaTag("property", "og:url", url);
  metaTag("name", "twitter:title", meta.title);
  metaTag("name", "twitter:description", meta.description);
  setTag('link[rel="canonical"]', () => { const l = document.createElement("link"); l.setAttribute("rel", "canonical"); return l; }, "href", url);
}
