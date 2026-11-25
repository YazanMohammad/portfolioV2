import type { YearMonth } from "@shared/index";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-09" -> "Sep 2024"; null (or malformed) -> "". */
export function formatYearMonth(v: YearMonth | null): string {
  const m = v ? /^(\d{4})-(\d{2})$/.exec(v) : null;
  const month = m ? MONTHS[Number(m[2]) - 1] : undefined;
  return m && month ? `${month} ${m[1]}` : "";
}

/** "Mar 2022 – May 2023"; omits missing parts without stray separators. */
export function dateRange(start: YearMonth | null, end: YearMonth | null, current = false): string {
  const from = formatYearMonth(start);
  const to = current ? "Present" : formatYearMonth(end);
  return [from, to].filter(Boolean).join(" – ");
}
