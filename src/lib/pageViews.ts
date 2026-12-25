/**
 * Page counts in PostHog. Off unless VITE_POSTHOG_KEY is set.
 *
 * Students and parents use this app, so this posts one small event by hand instead of loading PostHog's own script,
 * which can also record clicks, form fields and screens. Each event is the page's route and a random number that is
 * forgotten when the tab closes. Nothing is stored on the device.
 */
import { pageName } from "./pageName";

export interface PageViewOptions {
  key: string | undefined;
  /** PostHog's European servers unless set, because accounts there throw away IP addresses from the start. */
  host?: string;
}

/** Pages that aren't about how visitors use the app. */
const NOT_COUNTED = /^\/(admin|\.lovable)\//;

/** Lovable's previews, a computer running the code, automated browsers, and anyone whose browser asks not to be tracked. */
function shouldCount() {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  const { hostname } = window.location;
  const preview = hostname.includes("id-preview--") || hostname.includes("lovableproject.com") || hostname === "localhost" || hostname === "127.0.0.1";
  return !preview && !nav.webdriver && !nav.globalPrivacyControl && nav.doNotTrack !== "1";
}

/** Returns a function that counts a page, or null when counting is off. */
export function pageCounter({ key, host }: PageViewOptions): ((address: string) => void) | null {
  if (!key || !shouldCount()) return null;
  const visit = crypto.randomUUID();
  const url = `${(host || "https://eu.i.posthog.com").replace(/\/+$/, "")}/i/v0/e/`;
  let last = "";
  return (address) => {
    const page = pageName(address);
    if (page === last || NOT_COUNTED.test(page)) return;
    last = page;
    const event = {
      api_key: key,
      event: "$pageview",
      distinct_id: visit,
      properties: {
        $current_url: window.location.origin + (page.startsWith("/") ? page : "/unknown-page"),
        $pathname: page,
        // No profile of the visitor, and no guess at where they are.
        $process_person_profile: false,
        $geoip_disable: true,
      },
    };
    fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(event),
      // Without these the browser would add cookies and the address of the open page.
      credentials: "omit", referrerPolicy: "no-referrer", keepalive: true,
    }).catch(() => {}); // blocked or offline
  };
}
