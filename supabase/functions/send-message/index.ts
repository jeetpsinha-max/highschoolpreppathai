import { createHandler } from "../_shared/messageEmail.ts";

Deno.serve(createHandler(() => ({
  apiKey: Deno.env.get("RESEND_API_KEY"),
  to: Deno.env.get("CONTACT_TO_EMAIL"),
  from: Deno.env.get("CONTACT_FROM_EMAIL"),
})));
