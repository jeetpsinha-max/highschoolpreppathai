/**
 * Error reports to Sentry. Off unless VITE_SENTRY_DSN is set.
 *
 * Students and parents use this app, so a report is built from a short list of safe facts (see cleanEvent) and
 * everything else is thrown away. Add to that list only what can never hold a name, an email or something typed.
 */
import type { ErrorEvent } from "@sentry/browser";
import { pageName } from "./pageName";

/** Browser and React messages that hold only code names. Any other message could quote what someone typed. */
const SAFE_MESSAGES = [
  /^Cannot (read|set) properties of (undefined|null)( \((reading|setting) '[\w$]+'\))?$/,
  /^(undefined|null) is not an object \(evaluating '[\w$.[\]()]+'\)$/,
  /^(can't access property "[\w$]+", )?[\w$.()]+ is (undefined|null|not defined|not a function|not iterable|not a constructor)$/,
  /^(Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.|Importing a module script failed\.)$/,
  /^Minified React error #\d+/,
  /^(Maximum call stack size exceeded|too much recursion)/,
  /^Rendered (more|fewer) hooks than/,
];
/** The page's own files, whose names are part of these two messages. */
const MISSING_FILE = /^(Failed to fetch dynamically imported module|error loading dynamically imported module)/;

export function cleanMessage(message: string): string {
  const missing = MISSING_FILE.exec(message);
  if (missing) return missing[0];
  const safe = SAFE_MESSAGES.map((m) => m.exec(message)).find(Boolean);
  return safe ? safe[0] : "Message left out, because it could hold something personal";
}

/** A built file such as /assets/index-abc.js. Anything else could be a page address, which can hold a sign-in code. */
const cleanFile = (file = "") => /\/assets\/[\w.-]+\.js(?=$|[?#])/.exec(file)?.[0] ?? "outside the app's files";
const cleanName = (name: string | undefined, otherwise: string) => (name && /^[\w$.<> ]{1,80}$/.test(name) ? name : otherwise);

/** "Safari 26 on iOS". Enough to repeat a bug, and too common to point to a person. */
export function browserName(agent: string): string {
  const os = /iPhone|iPad/.test(agent) ? "iOS" : /Android/.test(agent) ? "Android" : /Windows/.test(agent) ? "Windows" : /Mac OS/.test(agent) ? "macOS" : "other";
  const [, name, version] = /(Edg|Firefox|CriOS|Chrome)\w*\/(\d+)/.exec(agent) ?? [null, /Safari/.test(agent) ? "Safari" : "other", /Version\/(\d+)/.exec(agent)?.[1] ?? ""];
  return `${name} ${version} on ${os}`.replace("  ", " ");
}

/** The whole of what leaves the browser. Returns null for a report with no error in it. */
export function cleanEvent(event: ErrorEvent, address: string, agent: string): ErrorEvent | null {
  const errors = event.exception?.values;
  if (!errors?.length) return null;
  return {
    type: undefined,
    event_id: event.event_id,
    timestamp: event.timestamp,
    platform: event.platform,
    level: event.level,
    environment: event.environment,
    sdk: event.sdk,
    tags: { page: pageName(address), browser: browserName(agent) },
    exception: {
      values: errors.map((e) => ({
        type: cleanName(e.type, "Error"),
        value: cleanMessage(e.value ?? ""),
        mechanism: e.mechanism && { type: e.mechanism.type, handled: e.mechanism.handled },
        stacktrace: {
          frames: e.stacktrace?.frames?.map((f) => ({
            filename: cleanFile(f.filename), function: cleanName(f.function, "?"), lineno: f.lineno, colno: f.colno, in_app: f.in_app,
          })),
        },
      })),
    },
  };
}

/** One broken page can fail over and over. The free plan has 5,000 reports a month for everyone. */
const MOST_PER_VISIT = 10;

let send: ((error: unknown) => void) | null = null;
let waiting: unknown[] | null = null;

/** Reports an error the app caught itself, such as one an ErrorBoundary shows a message for. */
export function reportError(error: unknown) {
  if (send) send(error);
  else waiting?.push(error);
}

export async function startErrorReporting(dsn: string | undefined, { environment }: { environment: string }) {
  if (!dsn || waiting) return;
  const early: unknown[] = (waiting = []);
  // Errors from before Sentry has loaded.
  const onError = (e: globalThis.ErrorEvent) => { early.push(e.error); };
  const onRejection = (e: PromiseRejectionEvent) => { early.push(e.reason); };
  window.addEventListener("error", onError);
  window.addEventListener("unhandledrejection", onRejection);
  try {
    const { captureException, dedupeIntegration, eventFiltersIntegration, globalHandlersIntegration, init } = await import("./sentry");
    let sent = 0;
    init({
      dsn,
      environment,
      // Only these three. Sentry's usual set also records clicks, console lines, page addresses and visits.
      defaultIntegrations: false,
      integrations: [eventFiltersIntegration(), globalHandlersIntegration(), dedupeIntegration()],
      // Version 11 collects all of these unless told not to. userInfo also covers the visitor's IP address.
      dataCollection: {
        userInfo: false, cookies: false, httpHeaders: false, httpBodies: [], urlQueryParams: false,
        databaseQueryData: false, stackFrameVariables: false, frameContextLines: 0,
      },
      sendClientReports: false,
      maxBreadcrumbs: 0,
      beforeSend: (event) => (sent++ < MOST_PER_VISIT ? cleanEvent(event, window.location.pathname, navigator.userAgent) : null),
    });
    send = (error) => { captureException(error); };
    early.forEach(send);
  } catch {
    // Sentry is blocked or offline. The app doesn't need it.
  } finally {
    window.removeEventListener("error", onError);
    window.removeEventListener("unhandledrejection", onRejection);
  }
}
