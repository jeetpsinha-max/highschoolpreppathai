import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { pageCounter } from "@/lib/pageViews";

/** Counts each page a visitor opens. See lib/pageViews for what is sent. */
export function PageViews() {
  const { pathname } = useLocation();
  const [count] = useState(() =>
    pageCounter({ key: import.meta.env.PROD ? import.meta.env.VITE_POSTHOG_KEY : undefined, host: import.meta.env.VITE_POSTHOG_HOST }),
  );
  useEffect(() => count?.(pathname), [count, pathname]);
  return null;
}
