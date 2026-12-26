import { supabase } from "@/integrations/supabase/client";

type Rpc = (fn: "link_parent_with_code", args: { _code: string }) => PromiseLike<{ data: unknown; error: unknown }>;

/** Normalises what a parent typed: spaces and dashes removed, upper case. */
export function normaliseLinkCode(input: string): string {
  return input.replace(/[\s-]+/g, "").toUpperCase();
}

/**
 * Links the signed-in parent to a student using the one-time code the student made on
 * their dashboard. Knowing a student's email is not enough to link.
 */
export async function linkParentWithCode(
  input: string,
  rpc: Rpc = (fn, args) => supabase.rpc(fn, args),
): Promise<{ error: Error | null; studentId?: string }> {
  const code = normaliseLinkCode(input);
  if (code.length < 6) return { error: new Error("Enter the code from your child's dashboard") };
  const { data, error } = await rpc("link_parent_with_code", { _code: code });
  if (error) return { error: error instanceof Error ? error : new Error(String((error as { message?: string }).message ?? error)) };
  if (typeof data !== "string" || !data) return { error: new Error("That code is wrong or has expired") };
  return { error: null, studentId: data };
}
