import type { ProjectCard } from "@shared/index";
import { fileUrl } from "@/lib/api";

/** The project picture: the uploaded image, or a plain window with the project's own title, category and tags. */
export function ProjectFrame({ project }: { project: ProjectCard }) {
  if (project.imageKey) {
    return (
      <div className="project-frame project-frame--image">
        <img src={fileUrl(project.imageKey)} alt={project.imageAlt ?? ""} loading="lazy" decoding="async" />
      </div>
    );
  }
  const tags = project.technologies.slice(0, 5);
  return (
    <div className="project-frame project-frame--stand" role="img" aria-label={project.title}>
      <div className="project-frame__bar">
        <span className="project-frame__dots"><i /><i /><i /></span>
        <span>{project.category}</span>
      </div>
      <div className="project-frame__body">
        <b>{project.title}</b>
        {tags.length > 0 && (
          <span className="project-frame__tags">{tags.map((t) => <i key={t}>{t}</i>)}</span>
        )}
      </div>
    </div>
  );
}
