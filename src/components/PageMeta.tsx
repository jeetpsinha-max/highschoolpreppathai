import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { pageName } from "@/lib/pageName";
import { applyMeta, metaFor } from "@/lib/pageMeta";

/** Gives every page its own title, description and address for search engines. */
export function PageMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    // A school profile sets its own, because the name comes from the database
    if (pageName(pathname) !== "/schools/:id") applyMeta(metaFor(pathname), pathname);
  }, [pathname]);
  return null;
}
