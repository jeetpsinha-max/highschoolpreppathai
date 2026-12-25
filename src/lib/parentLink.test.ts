import { describe, it, expect, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc: vi.fn() } }));

import { linkParentWithCode, normaliseLinkCode } from "./parentLink";

describe("parent linking", () => {
  it("normalises the typed code", () => {
    expect(normaliseLinkCode(" abcd-2345 ")).toBe("ABCD2345");
  });

  it("calls the code-based function, never the old email one", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: "student-9", error: null });
    const res = await linkParentWithCode("abcd 2345", rpc);
    expect(rpc).toHaveBeenCalledWith("link_parent_with_code", { _code: "ABCD2345" });
    expect(res).toEqual({ error: null, studentId: "student-9" });
  });

  it("refuses something that isn't a code before asking the server", async () => {
    const rpc = vi.fn();
    const res = await linkParentWithCode("kid@school.org".slice(0, 3), rpc);
    expect(rpc).not.toHaveBeenCalled();
    expect(res.error).toBeInstanceOf(Error);
  });

  it("passes the server's refusal back", async () => {
    const rpc = vi.fn().mockResolvedValue({ data: null, error: { message: "That code is wrong or has expired." } });
    const res = await linkParentWithCode("WRONG123", rpc);
    expect(res.error?.message).toMatch(/wrong or has expired/);
  });
});
