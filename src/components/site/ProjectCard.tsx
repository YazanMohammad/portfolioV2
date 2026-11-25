import { Link } from "wouter";
import type { ProjectCard as ProjectCardData } from "@shared/index";
import { ProjectFrame } from "./ProjectFrame";
import { ProjectLinks } from "./ProjectLinks";

export function Tags({ items }: { items: string[] }) {
  if (items.length === 0) return null;
  return <ul className="tags">{items.map((t) => <li key={t}>{t}</li>)}</ul>;
}

/** The project's words: category, title (links to its page), summary, technologies, links. */
export function ProjectText({ project }: { project: ProjectCardData }) {
  return (
    <>
      <p className="project-card__cat">{project.category}</p>
      <h3><Link href={`/projects/${project.slug}`}>{project.title}</Link></h3>
      <p>{project.summary}</p>
      <Tags items={project.technologies} />
      <ProjectLinks project={project} />
    </>
  );
}

/** Every project after the first: an open card (cards.md, kit `.card--open`): its words on the page ground,
 *  then a direct `.panel` child (the motion layer lifts it) holding the picture frame (`.frame__img` zooms). */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  return (
    <article className="card card--open span-6 project-card">
      <ProjectText project={project} />
      <div className="panel project-card__panel"><ProjectFrame project={project} /></div>
    </article>
  );
}
