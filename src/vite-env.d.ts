/// <reference types="vite/client" />
/// <reference types="vite-plugin-pwa/client" />

interface ImportMetaEnv {
  /** Sentry's address for this project's error reports. Public by design. Unset means no error reports. */
  readonly VITE_SENTRY_DSN?: string;
}
