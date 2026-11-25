import { Link } from "wouter";
import type { ProjectCard as ProjectCardData } from "@shared/index";
import { ProjectLinks } from "./ProjectLinks";
import { Tags } from "./ProjectCard";

/** Non-featured project: a compact row. */
export function ProjectRow({ project }: { project: ProjectCardData }) {
  return (
    <li className="project-row">
      <div>
        <p className="project-card__cat">{project.category}</p>
        <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
        <p>{project.summary}</p>
      </div>
      <div className="project-row__side">
        <Tags items={project.technologies} />
        <ProjectLinks project={project} />
      </div>
    </li>
  );
}
