import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, posix } from "node:path";
import { describe, expect, it } from "vitest";
import { seedSkills } from "../../db/seed-data";
import fallback from "../../src/content/fallback.json";

// A kit file the site loads but git does not track works locally and breaks on deploy.
const ROOT = join(import.meta.dirname, "..", "..");
const read = (path: string) => readFileSync(join(ROOT, path), "utf8");
const tracked = new Set(execFileSync("git", ["ls-files"], { cwd: ROOT, encoding: "utf8" }).split(/\r?\n/).filter(Boolean));

function srcFiles(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const rel = `${dir}/${name}`;
    if (statSync(join(ROOT, rel)).isDirectory()) return srcFiles(rel);
    return /\.(tsx?|css)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [rel] : [];
  });
}

const sources = ["public/kit-entry.js", "public/boot.js", "index.html", "vite-plugins/site-head.ts", ...srcFiles("src")];
const wanted = new Map<string, string>(); // repo path -> why

function want(path: string, why: string) {
  if (!wanted.has(path)) wanted.set(path, why);
}

for (const file of sources) {
  const text = read(file);
  for (const m of text.matchAll(/["'`(=\s]\/assets\/([\w./-]+\.(?:js|css|json|svg|png|woff2?))/g)) {
    // Skip documentation placeholders such as /assets/x.js in comments.
    if (m[1] === "x.js") continue;
    want(`public/assets/${m[1]}`, file);
  }
  for (const m of text.matchAll(/data-moment["']?\s*[:=]\s*["']([\w-]+)["']/g)) {
    want(`public/assets/moments/${m[1]}/moment.js`, `${file} data-moment`);
    want(`public/assets/moments/${m[1]}/moment.css`, `${file} data-moment`);
  }
  // kit-entry loads these by attribute: [data-fx]/[data-glow] load effects/fx.js, [data-ui] loads ui/ui.js.
  if (/\bdata-(?:fx|glow)\b/.test(text)) want("public/assets/effects/fx.js", `${file} data-fx`);
  if (/\bdata-ui(?:-load)?\b/.test(text)) want("public/assets/ui/ui.js", `${file} data-ui`);
}

// Kit files import each other; follow relative imports from every wanted .js file.
for (const [path] of [...wanted]) {
  if (!path.endsWith(".js") || !existsSync(join(ROOT, path))) continue;
  for (const m of read(path).matchAll(/(?:from\s*|import\s*\(?\s*)["'](\.{1,2}\/[^"']+\.js)["']/g)) {
    want(posix.normalize(posix.join(posix.dirname(path), m[1])), `${path} import`);
  }
}

for (const slug of new Set([...seedSkills.map((s) => s.iconSlug), ...fallback.skills.map((s: { iconSlug: string | null }) => s.iconSlug)])) {
  if (slug) want(`public/icons/${slug}.svg`, "iconSlug");
}

describe("kit files the site uses are tracked by git", () => {
  it("finds the references it is meant to check", () => {
    expect(wanted.has("public/assets/system.js")).toBe(true);
    expect(wanted.has("public/assets/ui/cards.css")).toBe(true);
    expect(wanted.has("public/assets/moments/letters-assemble/moment.js")).toBe(true);
    expect(wanted.has("public/assets/ui/ui.js")).toBe(true);
    expect(wanted.has("public/icons/typescript.svg")).toBe(true);
  });
  it("tracks every referenced file", () => {
    const missing = [...wanted].filter(([path]) => !tracked.has(path)).map(([path, why]) => `${path} (from ${why})`);
    expect(missing).toEqual([]);
  });
});
