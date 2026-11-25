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

/** Every project after the first: an open card (kit `.card--open`) holding its picture frame. */
export function ProjectCard({ project }: { project: ProjectCardData }) {
  return (
    <article className="card card--open span-6 project-card">
      <ProjectFrame project={project} />
      <ProjectText project={project} />
    </article>
  );
}
