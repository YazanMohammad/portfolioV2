import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
import { ProjectTitle } from "./ProjectTitle";
import "./site.css";
export function Hero({ profile, projects = [] }: { profile: PublicContent["profile"]; projects?: PublicContent["projects"] }) {
  const cv = safeHref(profile.cvUrl);
  return <section className="hero" aria-labelledby="hero-h"><div className="wrap">
    <div className="hero__mast"><h1 id="hero-h">{profile.name}</h1><div className="hero__meta"><p className="hero__kicker">{profile.headline}</p>{profile.location && <p className="eyebrow">{profile.location}</p>}</div></div>
    {projects.length > 0 && <nav className="hero__contents" aria-label="Project contents">{projects.map((project, index) => <a key={project.id} href={`#project-${project.slug}`}><span className="num">{String(index + 1).padStart(2, "0")}</span>{" "}<span><ProjectTitle title={project.title} /></span></a>)}</nav>}
    <div className="hero__bottom"><div className="hero__intro"><p className="hero__lead">{profile.intro}</p>
      <div className="btn-row">{projects.length > 0 && <a className="text-link" href="#work">{siteCopy.hero.primary}<span aria-hidden="true"> ↘</span></a>}{cv && <a className="text-link" href={cv}>{siteCopy.hero.secondary}</a>}</div>
      {profile.availabilityText && <p className="hero__status">{profile.availabilityText}</p>}
    </div></div>
  </div></section>;
}
