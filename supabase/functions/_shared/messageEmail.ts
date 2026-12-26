/** Turns a message from the Contact or Beta for Schools page into an email to PrepPath, sent with Resend. */

const LABELS = {
  contact: { name: "Name", email: "Email", subject: "Subject", message: "Message" },
  school: { schoolName: "School", contactName: "Name", email: "Email", phone: "Phone", studentCount: "Students", message: "Message" },
} as const;
const REQUIRED = { contact: ["name", "email", "subject", "message"], school: ["schoolName", "contactName", "email"] } as const;
const LONGEST = { message: 5000, other: 255 };
/** Resend's free plan stops at 100 emails a day, so one visitor can't use them all up. */
const MOST = 5;
const WINDOW_MS = 10 * 60 * 1000;

export interface Settings {
  apiKey?: string;
  /** Where messages go. */
  to?: string;
  /** Needs a domain verified at Resend. Without one, Resend only delivers to the account owner's own address. */
  from?: string;
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const answer = (status: number, body: object) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
/** Mail headers are one line each. */
const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

export function readMessage(body: unknown): { subject: string; replyTo: string; text: string } | null {
  const { kind, fields } = (body ?? {}) as { kind?: unknown; fields?: Record<string, unknown> };
  if ((kind !== "contact" && kind !== "school") || !fields || typeof fields !== "object") return null;
  const labels: Record<string, string> = LABELS[kind];
  const read: Record<string, string> = {};
  for (const name of Object.keys(labels)) {
    const value = fields[name] ?? "";
    if (typeof value !== "string" || value.length > (name === "message" ? LONGEST.message : LONGEST.other)) return null;
    read[name] = name === "message" ? value.trim() : oneLine(value);
  }
  if (REQUIRED[kind].some((name) => !read[name]) || !/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(read.email)) return null;
  return {
    subject: kind === "contact" ? `PrepPath message: ${read.subject}` : `PrepPath school sign-up: ${read.schoolName}`,
    replyTo: read.email,
    text: Object.entries(labels).filter(([name]) => read[name]).map(([name, label]) => `${label}: ${read[name]}`).join("\n"),
  };
}

export function createHandler(settings: () => Settings, send: typeof fetch = fetch, now = Date.now) {
  const recent = new Map<string, number[]>();
  return async (req: Request): Promise<Response> => {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    if (req.method !== "POST") return answer(405, { error: "Use POST." });
    const message = readMessage(await req.json().catch(() => null));
    if (!message) return answer(400, { error: "Something is missing or too long." });

    const { apiKey, to, from } = settings();
    if (!apiKey || !to) return answer(503, { error: "Messages are not set up yet." });

    const visitor = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    for (const [who, times] of recent) if (times[times.length - 1] <= now() - WINDOW_MS) recent.delete(who);
    const times = (recent.get(visitor) ?? []).filter((t) => t > now() - WINDOW_MS);
    if (times.length >= MOST) return answer(429, { error: "Too many messages. Try again later." });
    recent.set(visitor, [...times, now()]);

    try {
      const res = await send("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: from || "PrepPath <onboarding@resend.dev>", to: [to], reply_to: message.replyTo, subject: message.subject, text: message.text }),
      });
      if (res.ok) return answer(200, { sent: true });
      // The status alone: Resend's answer can repeat the visitor's address.
      console.error("Resend refused a message:", res.status);
    } catch {
      console.error("Resend could not be reached");
    }
    return answer(502, { error: "The message was not sent." });
  };
}
