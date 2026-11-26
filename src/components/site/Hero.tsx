import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
import "./site.css";
export function Hero({ profile, projects = [] }: { profile: PublicContent["profile"]; projects?: PublicContent["projects"] }) {
  const cv = safeHref(profile.cvUrl);
  return <section className="hero" aria-labelledby="hero-h"><div className="wrap">
    <div className="hero__mast"><p className="hero__kicker">{profile.headline}</p><p className="eyebrow">{profile.location}</p></div>
    <h1 id="hero-h">{profile.name}</h1>
    <div className="hero__bottom"><p className="hero__note">{siteCopy.hero.heading}</p><div className="hero__intro"><p className="hero__lead">{profile.intro}</p>
      <div className="btn-row">{projects.length > 0 && <a className="text-link" href="#work">{siteCopy.hero.primary}<span aria-hidden="true"> ↘</span></a>}{cv && <a className="text-link" href={cv}>{siteCopy.hero.secondary}</a>}</div>
      {profile.availabilityText && <p className="hero__status">{profile.availabilityText}</p>}
    </div></div>
  </div></section>;
}
