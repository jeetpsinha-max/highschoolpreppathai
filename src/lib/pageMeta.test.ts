import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { metaFor, PAGE_META, SITE_URL } from "./pageMeta";

const file = (name: string) => readFileSync(name, "utf8");
const listed = [...file("public/sitemap.xml").matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);

describe("page titles and descriptions", () => {
  it("are short enough to show whole, and never repeated", () => {
    const all = Object.values(PAGE_META);
    for (const m of all) {
      expect(m.title.length, m.title).toBeLessThanOrEqual(60);
      expect(m.description.length, m.description).toBeLessThanOrEqual(155);
    }
    expect(new Set(all.map((m) => m.title)).size).toBe(all.length);
    expect(new Set(all.map((m) => m.description)).size).toBe(all.length);
  });

  it("keep personal and missing pages out of search", () => {
    for (const p of ["/dashboard", "/parent-dashboard", "/documents", "/admin/status", "/auth", "/nope"]) expect(metaFor(p).hidden, p).toBe(true);
    for (const p of ["/", "/schools", "/about", "/schools/abc", "/sports-rankings/lacrosse"]) expect(metaFor(p).hidden, p).toBeFalsy();
  });

  it("name the sport, without letting the address write anything else", () => {
    expect(metaFor("/sports-rankings/field-hockey").title).toBe("High School Field Hockey Rankings | PrepPath");
    expect(metaFor("/sports-rankings/%3Cscript%3E").title).not.toContain("<");
    expect(() => metaFor("/sports-rankings/%E0%A4%A")).not.toThrow();
  });
});

describe("the site's address", () => {
  it("is the same in index.html, robots.txt and the sitemap", () => {
    expect(file("index.html")).toContain(`<link rel="canonical" href="${SITE_URL}/" />`);
    expect(file("index.html")).toContain(`<meta property="og:image" content="${SITE_URL}/og-image.png" />`);
    expect(file("public/robots.txt")).toContain(`Sitemap: ${SITE_URL}/sitemap.xml`);
    expect(listed.every((u) => u.startsWith(`${SITE_URL}/`))).toBe(true);
  });

  it("lists exactly the pages meant for search", () => {
    const open = Object.entries(PAGE_META).filter(([, m]) => !m.hidden).map(([p]) => SITE_URL + p);
    expect([...listed].sort()).toEqual(open.sort());
  });
});
