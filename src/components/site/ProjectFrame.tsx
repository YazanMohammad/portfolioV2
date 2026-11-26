import type { ProjectCard } from "@shared/index";
import { fileUrl } from "@/lib/api";
export function ProjectFrame({project}:{project:ProjectCard}) {
  if(project.imageKey) return <div className="project-frame"><img src={fileUrl(project.imageKey)} alt={project.imageAlt ?? ""} loading="lazy" decoding="async"/></div>;
  const words=project.title.split(/\s+/);
  return <div className={`project-frame type-plate type-plate--${project.id % 3}`} role="img" aria-label={project.title}>
    <span className="type-plate__label" aria-hidden="true">{project.category}</span>
    <span className="type-plate__title" aria-hidden="true">{words.map((word,i)=><span key={i}>{word}{i<words.length-1 && " "}</span>)}</span>
    <span className="type-plate__foot" aria-hidden="true">{project.technologies[0]}</span>
  </div>;
}
