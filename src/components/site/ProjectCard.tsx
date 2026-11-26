import { Link } from "wouter";
import type { ProjectCard as ProjectCardData } from "@shared/index";
import { ProjectFrame } from "./ProjectFrame";
import { ProjectLinks } from "./ProjectLinks";
export function Tags({ items }: { items: string[] }) {
  return items.length ? <ul className="tags">{items.map(t=><li key={t}>{t}</li>)}</ul> : null;
}
export function ProjectText({project}:{project:ProjectCardData}) {
  return <><p className="project-card__cat eyebrow">{project.category}</p><h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3><p className="project-summary">{project.summary}</p><Tags items={project.technologies}/><ProjectLinks project={project}/></>;
}
export function ProjectCard({project,index=0}:{project:ProjectCardData;index?:number}) {
  return <article className="project-entry"><span className="project-number">{String(index+1).padStart(2,"0")}</span><div className="project-text"><ProjectText project={project}/></div><div className="project-visual"><ProjectFrame project={project}/></div></article>;
}
