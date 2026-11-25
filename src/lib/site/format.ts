const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function month(value: string): string {
  const match = /^(\d{4})-(\d{2})/.exec(value);
  const name = match ? MONTHS[Number(match[2]) - 1] : undefined;
  return match && name ? `${name} ${match[1]}` : value;
}

/** "Sep 2024 – Jan 2025", "Since Sep 2024", "Until Jan 2025"; null when nothing is known. */
export function formatRange(start: string | null, end: string | null, current: boolean): string | null {
  if (start && end && !current) return `${month(start)} – ${month(end)}`;
  if (start) return current || !end ? `Since ${month(start)}` : `${month(start)} – ${month(end)}`;
  if (end && !current) return `Until ${month(end)}`;
  return null;
}

/** "https://github.com/x" -> "github.com/x" (no protocol, no trailing slash). */
export function hostLabel(url: string): string {
  return url.replace(/^[a-z][a-z0-9+.-]*:\/\//i, "").replace(/\/+$/, "");
}

export function paragraphs(text: string): string[] {
  return text.split(/\r?\n\s*\r?\n/).map((p) => p.trim()).filter(Boolean);
}
