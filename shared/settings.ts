import { z } from "zod";
import { siteCopy } from "../src/content/copy";

export type SiteCopy = typeof siteCopy;
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] };
export const longCopyKeys = new Set(["lead", "sent", "networkError", "rateLimited", "line", "loadError", "description"]);
function copyShape(value: Record<string, unknown>): z.ZodTypeAny {
  return z.object(Object.fromEntries(Object.entries(value).map(([key, item]) => [key,
    (typeof item === "string" ? z.string().trim().max(longCopyKeys.has(key) ? 1000 : 300) : copyShape(item as Record<string, unknown>)).optional(),
  ]))).strict();
}
export const CopyOverrides = copyShape(siteCopy) as z.ZodType<DeepPartial<SiteCopy>>;
export const hexColour = z.string().regex(/^#[0-9a-fA-F]{6}$/, "Use a six-digit hex colour.").transform(value => value.toLowerCase());
export const themeDefaults = {
  bg: "#0c0c0c", surface: "#141414", line: "#262626", text: "#eaeaea", muted: "#8f8f8f", accent: "#d4ff3a", onAccent: "#0c0c0c",
  grid: true, sphere: true, sectionShapes: true, marquee: true, cursorPreview: true, nameReveal: true,
  heroShape: "sphere" as "sphere" | "ring" | "halfDisc", highlightWord: "Jordan",
};
export type SiteTheme = typeof themeDefaults;
export const colourKeys = ["bg", "surface", "line", "text", "muted", "accent", "onAccent"] as const;
export const toggleKeys = ["grid", "sphere", "sectionShapes", "marquee", "cursorPreview", "nameReveal"] as const;
export const ThemeOverrides = z.object({
  bg: hexColour.optional(), surface: hexColour.optional(), line: hexColour.optional(), text: hexColour.optional(), muted: hexColour.optional(), accent: hexColour.optional(), onAccent: hexColour.optional(),
  grid: z.boolean().optional(), sphere: z.boolean().optional(), sectionShapes: z.boolean().optional(), marquee: z.boolean().optional(), cursorPreview: z.boolean().optional(), nameReveal: z.boolean().optional(),
  heroShape: z.enum(["sphere", "ring", "halfDisc"]).optional(), highlightWord: z.string().trim().max(40).optional(),
}).strict();
function luminance(colour: string) {
  const channels = [1, 3, 5].map(index => parseInt(colour.slice(index, index + 2), 16) / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
  return channels[0]! * .2126 + channels[1]! * .7152 + channels[2]! * .0722;
}
export function contrast(a: string, b: string) {
  const x = luminance(a), y = luminance(b);
  return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
}
export function contrastPairs(theme: SiteTheme) {
  return ([["text", "bg"], ["muted", "bg"], ["text", "surface"], ["onAccent", "accent"]] as const)
    .map(([foreground, background]) => ({ foreground, background, ratio: contrast(theme[foreground], theme[background]) }));
}
/** Read only known default keys and valid leaves; old/future/malformed stored values cannot reach the UI. */
function mergeCopy(defaults: Record<string, unknown>, input: unknown): Record<string, unknown> {
  const source = input && typeof input === "object" && !Array.isArray(input) ? input as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(defaults).map(([key, value]) => {
    const candidate = source[key];
    return [key, typeof value === "string"
      ? (typeof candidate === "string" && candidate.trim() && candidate.trim().length <= (longCopyKeys.has(key) ? 1000 : 300) ? candidate.trim() : value)
      : mergeCopy(value as Record<string, unknown>, candidate)];
  }));
}
export function mergeSettings(input?: {copy?: unknown; theme?: unknown} | null): {copy: SiteCopy; theme: SiteTheme} {
  const theme = { ...themeDefaults };
  const source = input?.theme && typeof input.theme === "object" ? input.theme as Record<string, unknown> : {};
  for (const key of Object.keys(ThemeOverrides.shape) as (keyof SiteTheme)[]) {
    const result = ThemeOverrides.shape[key].safeParse(source[key]);
    if (result.success && result.data !== undefined) Object.assign(theme, { [key]: result.data });
  }
  // A corrupted stored palette falls back as a whole, preserving accessible paired colours.
  if (contrastPairs(theme).some(pair => pair.ratio < 4.5)) for (const key of colourKeys) theme[key] = themeDefaults[key];
  return { copy: mergeCopy(siteCopy, input?.copy) as SiteCopy, theme };
}
export const SettingsInput = z.object({ copy: CopyOverrides.optional(), theme: ThemeOverrides.optional() }).strict().superRefine((value, ctx) => {
  const theme = { ...themeDefaults, ...value.theme };
  for (const pair of contrastPairs(theme)) if (pair.ratio < 4.5) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["theme", pair.foreground], message: `${pair.foreground}/${pair.background} must reach 4.5:1 contrast.` });
});
export type SettingsInput = z.infer<typeof SettingsInput>;
export type AdminSettings = { copy: DeepPartial<SiteCopy>; theme: Partial<SiteTheme>; defaults: {copy: SiteCopy; theme: SiteTheme}; updatedAt: string | null };
