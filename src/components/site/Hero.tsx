import { useId } from "react";
import { HandStroke } from "./Poster";
import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
import { ProjectTitle } from "./ProjectTitle";
import "./site.css";
import "./poster.css";
export function Hero({ profile, projects = [] }: { profile: PublicContent["profile"]; projects?: PublicContent["projects"] }) {
  const cv = safeHref(profile.cvUrl);
  const stampId = useId();
  const names = profile.name.split(" ");
  return <section className="hero" aria-labelledby="hero-h"><div className="wrap">
    <div className="hero__mast"><h1 id="hero-h" aria-label={profile.name}>{names.map((name, line) => <span className="name-line" key={line}>{line > 0 && <span className="sr-only"> </span>}{Array.from(name).map((letter, i) => <span className="name-letter" key={i}>{letter}</span>)}</span>)}</h1><svg className="hero-stamp" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="78"/><defs><path id={stampId} d="M80,20 a60,60 0 1,1 -.01,0"/></defs><text><textPath href={`#${stampId}`} textLength="377">AI ENGINEER · JORDAN · AI ENGINEER · JORDAN · </textPath></text><path className="stamp-mark" d="M52 83 L103 83 M85 63 L106 83 L85 103"/></svg><div className="hero__meta"><p className="hero__kicker">{profile.headline}</p>{profile.location && <p className="eyebrow">{profile.location}</p>}</div></div>
    {projects.length > 0 && <nav className="hero__contents" aria-label="Project contents">{projects.map((project, index) => <a key={project.id} href={`#project-${project.slug}`}><span className="num">{String(index + 1).padStart(2, "0")}</span>{" "}<span><ProjectTitle title={project.title} /></span></a>)}</nav>}
    <div className="hero__bottom"><div className="hero__intro"><p className="hero__lead">{profile.intro.includes("Jordan") ? <>{profile.intro.slice(0, profile.intro.indexOf("Jordan"))}<span className="scribble-word">Jordan<HandStroke kind="underline" /></span>{profile.intro.slice(profile.intro.indexOf("Jordan") + 6)}</> : profile.intro}</p>
      <div className="btn-row">{projects.length > 0 && <a className="text-link" href="#work">{siteCopy.hero.primary}<span aria-hidden="true"> ↘</span></a>}{cv && <a className="text-link" href={cv}>{siteCopy.hero.secondary}</a>}</div>
      {profile.availabilityText && <p className="hero__status">{profile.availabilityText}</p>}
    </div></div>
  </div></section>;
}
