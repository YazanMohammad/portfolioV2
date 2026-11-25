import { readFileSync } from "node:fs";
import type { Plugin } from "vite";
import type { PublicContent } from "../shared/index";
import { siteCopy } from "../src/content/copy";

type Profile = PublicContent["profile"];

export function buildPersonJsonLd(profile: Profile, origin?: string): Record<string, unknown> {
  const sameAs = [profile.githubUrl, profile.linkedinUrl].filter((u): u is string => Boolean(u));
  const ld: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.headline,
    email: profile.email,
  };
  if (origin) ld.url = origin;
  if (profile.location) ld.homeLocation = { "@type": "Place", name: profile.location };
  if (sameAs.length > 0) ld.sameAs = sameAs;
  return ld;
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function renderHeroExtras(profile: Profile): { cv: string; meta: string } {
  const cv =
    profile.cvUrl !== null
      ? `<a class="btn btn--secondary" href="${escapeHtml(profile.cvUrl)}">${escapeHtml(siteCopy.hero.secondary)}</a>`
      : "";
  const parts = [
    profile.availabilityText ? `<span class="hero__status">${escapeHtml(profile.availabilityText)}</span>` : "",
    profile.location ? `<span>${escapeHtml(profile.location)}</span>` : "",
    `<a class="link" href="mailto:${escapeHtml(profile.email)}">${escapeHtml(siteCopy.hero.emailLabel)}</a>`,
  ].join("");
  return { cv, meta: `<p class="hero__meta">${parts}</p>` };
}

export function siteHead(options: { fallbackPath: string; siteOrigin?: string }): Plugin {
  return {
    name: "site-head",
    transformIndexHtml: {
      order: "pre",
      handler(html: string) {
        const { profile } = JSON.parse(readFileSync(options.fallbackPath, "utf8")) as PublicContent;
        const origin = options.siteOrigin?.replace(/\/+$/, "") || undefined;
        const jsonLd = JSON.stringify(buildPersonJsonLd(profile, origin)).replace(/</g, () => String.fromCharCode(92) + "u003c");
        const originTags = origin
          ? [
              `<link rel="canonical" href="${escapeHtml(origin)}/">`,
              `<meta property="og:image" content="${escapeHtml(origin)}/share.jpg">`,
            ].join("\n    ")
          : "";
        const extras = renderHeroExtras(profile);
        return html
          .replace("<!--site:cv-->", () => extras.cv)
          .replace("<!--site:meta-->", () => extras.meta)
          .replace("<!--site:jsonld-->", () => `<script type="application/ld+json">${jsonLd}</script>`)
          .replace("<!--site:origin-->", () => originTags)
          .replace(/%SITE_NAME%/g, () => escapeHtml(profile.name))
          .replace(/%SITE_HEADLINE%/g, () => escapeHtml(profile.headline))
          .replace(/%SITE_INTRO%/g, () => escapeHtml(profile.intro))
          .replace(/%SITE_HEROHEADING%/g, () => escapeHtml(siteCopy.hero.heading))
          .replace(/%SITE_SKIP%/g, () => escapeHtml(siteCopy.skipLink));
      },
    },
  };
}
