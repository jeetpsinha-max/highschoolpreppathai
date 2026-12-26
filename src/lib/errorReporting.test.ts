import type { ErrorEvent } from "@sentry/browser";
import { afterEach, describe, expect, it, vi } from "vitest";
import { browserName, cleanEvent, cleanMessage } from "./errorReporting";

const SAFARI = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.1 Mobile/15E148 Safari/604.1";
const PRIVATE = ["Maya", "maya@example.com", "3f2c-99", "secret-token", "my essay about"];

describe("cleanMessage", () => {
  it.each([
    "Cannot read properties of undefined (reading 'name')",
    "undefined is not an object (evaluating 'e.schools')",
    "t.map is not a function",
    "Failed to fetch",
    "Minified React error #310",
  ])("keeps %s", (m) => expect(cleanMessage(m)).toBe(m));

  it.each([
    `Unexpected token 'M', "Maya wrote my essay about "... is not valid JSON`,
    "duplicate key value violates unique constraint: (email)=(maya@example.com)",
    "User maya@example.com not found",
    "Cannot read properties of undefined (reading 'maya@example.com')",
    "Failed to fetch\nMaya",
  ])("leaves out %s", (m) => expect(cleanMessage(m)).toMatch(/^Message left out/));

  it("cuts what follows a safe start", () => {
    expect(cleanMessage("Failed to fetch dynamically imported module: https://x.test/assets/a.js?maya@example.com")).toBe("Failed to fetch dynamically imported module");
    expect(cleanMessage("Minified React error #31; visit https://react.dev/errors/31?args[]=Maya")).toBe("Minified React error #31");
  });
});

describe("browserName", () => {
  it("gives the browser, its main version and the system", () => {
    expect(browserName(SAFARI)).toBe("Safari 26 on iOS");
    expect(browserName("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/143.0.7499.40 Safari/537.36 Edg/143.0.1")).toMatch(/143 on Windows$/);
    expect(browserName("curl")).toBe("other on other");
  });
});

describe("cleanEvent", () => {
  it("keeps only the short list, whatever Sentry or a later version adds", () => {
    const event = {
      type: undefined, event_id: "abc", platform: "javascript", level: "error",
      message: "Maya", user: { email: "maya@example.com", ip_address: "1.2.3.4" },
      request: { url: "https://preppath.ai/schools/3f2c-99#access_token=secret-token", headers: { Referer: "Maya" } },
      breadcrumbs: [{ message: "typed my essay about" }], extra: { form: "Maya" }, contexts: { state: { name: "Maya" } }, tags: { student: "Maya" },
      exception: { values: [{
        type: "Maya's Error!", value: "Maya", mechanism: { type: "generic", handled: false, data: { name: "Maya" } },
        stacktrace: { frames: [
          { filename: "https://preppath.ai/assets/index-a1.js?maya@example.com", function: "render", lineno: 1, colno: 2, in_app: true, vars: { name: "Maya" }, context_line: "Maya" },
          { filename: "https://preppath.ai/auth#access_token=secret-token", function: "?" },
        ] },
      }] },
    } as unknown as ErrorEvent;
    const clean = cleanEvent(event, "/schools/3f2c-99", SAFARI)!;
    const text = JSON.stringify(clean);
    for (const p of [...PRIVATE, "1.2.3.4", "preppath.ai"]) expect(text).not.toContain(p);
    expect(clean.tags).toEqual({ page: "/schools/:id", browser: "Safari 26 on iOS" });
    expect(clean.exception?.values?.[0]).toMatchObject({ type: "Error", stacktrace: { frames: [{ filename: "/assets/index-a1.js", function: "render", lineno: 1 }, { filename: "outside the app's files" }] } });
  });

  it("sends nothing for a report without an error", () => {
    expect(cleanEvent({ type: undefined, message: "Maya" }, "/", SAFARI)).toBeNull();
  });
});

describe("startErrorReporting", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });

  const visit = (pathname: string) => {
    const page = new EventTarget();
    const sent: string[] = [];
    vi.stubGlobal("window", Object.assign(page, { location: { pathname } }));
    vi.stubGlobal("navigator", { userAgent: SAFARI });
    vi.stubGlobal("fetch", vi.fn(async (_url: string, init: { body: string | Uint8Array }) => {
      sent.push(typeof init.body === "string" ? init.body : new TextDecoder().decode(init.body));
      return { status: 200, headers: { get: () => null }, text: async () => "" };
    }));
    return sent;
  };

  it("does nothing without a key", async () => {
    const sent = visit("/");
    const { reportError, startErrorReporting } = await import("./errorReporting");
    await startErrorReporting(undefined, { environment: "test" });
    await startErrorReporting("", { environment: "test" });
    reportError(new Error("Maya"));
    await new Promise((r) => setTimeout(r, 50));
    expect(sent).toEqual([]);
  });

  it("sends a clean report through the real Sentry code, at most 10 a visit, and asks for no IP address", async () => {
    const sent = visit("/schools/3f2c-99");
    const { reportError, startErrorReporting } = await import("./errorReporting");
    const started = startErrorReporting("https://key@o1.ingest.sentry.io/1", { environment: "test" });
    reportError(new Error("Maya typed my essay about maya@example.com")); // before Sentry has loaded
    await started;
    for (let i = 0; i < 20; i++) reportError(new Error(`Maya ${i}`));
    await vi.waitFor(() => expect(sent.length).toBeGreaterThanOrEqual(1));
    await new Promise((r) => setTimeout(r, 200));
    expect(sent.length).toBeLessThanOrEqual(10);
    const all = sent.join("\n");
    for (const p of PRIVATE) expect(all).not.toContain(p);
    expect(all).toContain('"infer_ip":"never"');
    expect(all).toContain('"page":"/schools/:id"');
  });
});
