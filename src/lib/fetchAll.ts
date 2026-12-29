/** The database hands back at most this many rows per request. */
export const PAGE_ROWS = 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: unknown }>;

/**
 * Reads every row of a query, one page at a time. Without this a list stops at the first 1,000 rows and
 * nothing says so. The query must have a fixed order, or rows can repeat or go missing between pages.
 */
export async function fetchAll<T>(page: (from: number, to: number) => Page<T>): Promise<T[]> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE_ROWS) {
    const { data, error } = await page(from, from + PAGE_ROWS - 1);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE_ROWS) return rows;
  }
}

/** Splits "Princeton, NJ" into parts that must each match, without the characters the filter syntax uses. */
export function searchParts(search: string): string[] {
  return search.split(",").map((part) => part.replace(/[()%*\\":]/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean);
}
