import { supabase } from "@/integrations/supabase/client";

/** Shown when a message can't be sent. The same address as in the footer. */
export const SUPPORT_EMAIL = "jeetpsinha@gmail.com";

/** Emails a visitor's message to PrepPath. False when it was not sent, so the page never says it was. */
export async function sendMessage(kind: "contact" | "school", fields: Record<string, string>): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke("send-message", { body: { kind, fields } });
    return !error && data?.sent === true;
  } catch {
    return false;
  }
}
