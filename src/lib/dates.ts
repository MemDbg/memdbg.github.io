/* Date formatting used across the site. Months are "YYYY-MM" strings; full dates are Date objects (UTC). */

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthName = (ym: string) => MONTHS[Number(ym.slice(5, 7)) - 1]!;

/** "2024-10" → "Oct 2024" */
export const monthYear = (ym: string) => `${monthName(ym)} ${ym.slice(0, 4)}`;

/**
 * A date range for experience entries:
 * "2025-05", "2025-07" → "May – Jul 2025"; "2023-09", "2024-02" → "Sep 2023 – Feb 2024"; "2021-08" → "Aug 2021 – present".
 */
export const period = (start: string, end?: string) => {
  if (!end) return `${monthYear(start)} – present`;
  return start.slice(0, 4) === end.slice(0, 4)
    ? `${monthName(start)} – ${monthYear(end)}`
    : `${monthYear(start)} – ${monthYear(end)}`;
};

/** A Date as "2024-07-26", the form credentials and posts show. */
export const isoDate = (d: Date) => d.toISOString().slice(0, 10);
