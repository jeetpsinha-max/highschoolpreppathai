import { afterEach, describe, expect, it, vi } from "vitest";
import { pageCounter } from "./pageViews";

const KEY = "phc_test";

function visit({ hostname = "preppath.ai", ...nav }: Record<string, unknown> = {}) {
  const post = vi.fn(async (_url: string, _init: RequestInit) => new Response());
  vi.stubGlobal("window", { location: { hostname, origin: `https://${hostname}` } });
  vi.stubGlobal("navigator", nav);
  vi.stubGlobal("fetch", post);
  return post;
}
const bodies = (post: ReturnType<typeof visit>) => post.mock.calls.map(([, init]) => JSON.parse(init.body as string));

describe("pageCounter", () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it("is off without a key", () => {
    visit();
    expect(pageCounter({ key: undefined })).toBeNull();
    expect(pageCounter({ key: "" })).toBeNull();
  });

  it.each([
    ["a Lovable preview", { hostname: "id-preview--x.lovable.app" }],
    ["localhost", { hostname: "localhost" }],
    ["an automated browser", { webdriver: true }],
    ["Global Privacy Control", { globalPrivacyControl: true }],
    ["Do Not Track", { doNotTrack: "1" }],
  ])("is off for %s", (_name, setup) => {
    visit(setup);
    expect(pageCounter({ key: KEY })).toBeNull();
  });

  it("sends the route and nothing else about the visitor", () => {
    const post = visit({ userAgent: "Safari" });
    pageCounter({ key: KEY })!("/schools/3f2c-99?email=maya@example.com");
    expect(post).toHaveBeenCalledOnce();
    const [url, init] = post.mock.calls[0];
    expect(url).toBe("https://eu.i.posthog.com/i/v0/e/");
    expect(init).toMatchObject({ credentials: "omit", referrerPolicy: "no-referrer" });
    expect(bodies(post)[0]).toEqual({
      api_key: KEY, event: "$pageview", distinct_id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      properties: { $current_url: "https://preppath.ai/schools/:id", $pathname: "/schools/:id", $process_person_profile: false, $geoip_disable: true },
    });
  });

  it("keeps one random number for a visit and a new one for the next", () => {
    const post = visit();
    const first = pageCounter({ key: KEY, host: "https://us.i.posthog.com/" })!;
    first("/");
    first("/schools");
    pageCounter({ key: KEY })!("/");
    const ids = bodies(post).map((b) => b.distinct_id);
    expect(ids[0]).toBe(ids[1]);
    expect(ids[2]).not.toBe(ids[0]);
    expect(post.mock.calls[0][0]).toBe("https://us.i.posthog.com/i/v0/e/");
  });

  it("skips repeats, admin pages and addresses it can't name", () => {
    const post = visit();
    const count = pageCounter({ key: KEY })!;
    ["/schools/a", "/schools/b", "/admin/status", "/.lovable/oauth/consent", "/maya-lopez"].forEach(count);
    expect(bodies(post).map((b) => b.properties.$pathname)).toEqual(["/schools/:id", "unknown page"]);
    expect(JSON.stringify(bodies(post))).not.toContain("maya");
  });

  it("never breaks the page when PostHog is blocked", async () => {
    visit();
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    pageCounter({ key: KEY })!("/");
    await new Promise((r) => setTimeout(r, 0));
  });
});
