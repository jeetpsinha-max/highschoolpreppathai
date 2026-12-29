export const STATUSES = ["Not Started", "Essay Drafting", "Interview Completed", "Submitted", "Accepted"] as const;
export const CATEGORIES = ["Reach", "Target", "Safety"] as const;
export type Status = (typeof STATUSES)[number];
export type Category = (typeof CATEGORIES)[number];

/** One application. Everything in it was entered by the student. */
export interface Application {
  id: string;
  schoolName: string;
  category: Category;
  /** YYYY-MM-DD, or empty while the student doesn't know it. */
  deadline: string;
  status: Status;
}

const KEY = "preppath-applications";
type Store = Pick<Storage, "getItem" | "setItem">;

const isApplication = (a: Partial<Application> | null): a is Application =>
  !!a && typeof a.id === "string" && typeof a.schoolName === "string" && typeof a.deadline === "string" &&
  STATUSES.includes(a.status as Status) && CATEGORIES.includes(a.category as Category);

/** The applications kept in this browser. Empty when there are none or they can't be read. */
export function loadApplications(store?: Store): Application[] {
  try {
    const list: unknown = JSON.parse((store ?? localStorage).getItem(KEY) ?? "[]");
    return Array.isArray(list) ? list.filter(isApplication) : [];
  } catch {
    return [];
  }
}

/** False when the browser refuses to keep them, as in some private windows. */
export function saveApplications(apps: Application[], store?: Store): boolean {
  try {
    (store ?? localStorage).setItem(KEY, JSON.stringify(apps));
    return true;
  } catch {
    return false;
  }
}

export const isSent = (a: Application) => a.status === "Submitted" || a.status === "Accepted";

/** Today as YYYY-MM-DD where the student is. */
export function today(now = new Date()): string {
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
}

/** The soonest deadline still ahead, among applications not sent yet. */
export function nextDeadline(apps: Application[], from = today()): string | null {
  return apps.filter((a) => a.deadline >= from && !isSent(a)).map((a) => a.deadline).sort()[0] ?? null;
}

/** "Jan 15", with the year when it isn't this one. */
export function shortDate(iso: string, now = new Date()): string {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(y === now.getFullYear() ? {} : { year: "numeric" }) });
}
