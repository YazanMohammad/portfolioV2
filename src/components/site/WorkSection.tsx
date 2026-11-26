import type { ProjectCard as ProjectCardData } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { ProjectCard } from "./ProjectCard";
export function WorkSection({projects}:{projects:ProjectCardData[]}) {
  if (!projects.length) return null;
  return <section className="section work-section" id="work" aria-labelledby="work-h"><div className="wrap">
    <div className="section-heading"><p className="eyebrow">01 / Work</p><h2 id="work-h">{siteCopy.work.heading}</h2></div>
    <div className="project-index">{projects.map((p,i)=><ProjectCard key={p.id} project={p} index={i} />)}</div>
  </div></section>;
}
