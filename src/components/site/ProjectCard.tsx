import { Link } from "wouter";
import type { ProjectCard as ProjectCardData } from "@shared/index";
import { ProjectFrame } from "./ProjectFrame";
import { ProjectLinks } from "./ProjectLinks";

export function Tags({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return <ul className="tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

/** Featured project: the large card. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  return (
    <article className="project-card">
      <ProjectFrame project={project} />
      <div className="project-card__text">
        <p className="project-card__cat">{project.category}</p>
        <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
        <p>{project.summary}</p>
        <Tags items={project.technologies} />
        <ProjectLinks project={project} />
      </div>
    </article>
  );
}
