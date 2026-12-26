/** Every page in App.tsx, as its route is written there. A test checks that the list is complete. */
const PAGES = [
  "/", "/auth", "/.lovable/oauth/consent", "/about", "/contact", "/beta-for-schools", "/pilot-program",
  "/schools", "/schools/compare", "/schools/:id", "/sports-rankings", "/sports-rankings/:sport",
  "/ai-tools", "/ai-tools/school-matcher", "/ai-tools/school-generator", "/ai-tools/interview",
  "/ai-tools/improve-chances", "/ai-tools/assistant", "/ai-tools/ssat", "/ai-tools/essay-coach",
  "/ai-tools/application-tracker", "/ai-tools/social-scripts", "/ai-tools/financial-aid", "/ai-tools/school-visit",
  "/dashboard", "/parent-dashboard", "/parent-letter-writer", "/documents", "/timeline",
  "/admin/status", "/admin/import-schools", "/admin/bulk-enhancement",
];

/**
 * Names a page without saying which record is open, so "/schools/123?x=1" becomes "/schools/:id".
 * An address the app doesn't have is "unknown page", because a mistyped address can hold anything.
 */
export function pageName(address: string): string {
  const path = address.replace(/[?#].*$/, "").replace(/(.)\/+$/, "$1") || "/";
  if (PAGES.includes(path)) return path;
  const parts = path.split("/");
  return PAGES.find((page) => {
    const wanted = page.split("/");
    return page.includes(":") && wanted.length === parts.length && wanted.every((w, i) => (w.startsWith(":") ? parts[i] !== "" : w === parts[i]));
  }) ?? "unknown page";
}
