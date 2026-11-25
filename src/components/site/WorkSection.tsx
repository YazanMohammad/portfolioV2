import type { ProjectCard as ProjectCardData } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { ProjectCard } from "./ProjectCard";
import { ProjectRow } from "./ProjectRow";
import "@/styles/work.css";

export function WorkSection({ projects }: { projects: ProjectCardData[] }) {
  if (projects.length === 0) return null;
  const featured = projects.filter((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);
  return (
    <section className="section" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <h2 id="work-h">{siteCopy.work.heading}</h2>
        <div className="work-featured">
          {featured.map((p) => <ProjectCard key={p.id} project={p} />)}
        </div>
        {rest.length > 0 && (
          <>
            {featured.length > 0 && <h3 className="work-more">{siteCopy.work.moreHeading}</h3>}
            <ul className="work-rows">
              {rest.map((p) => <ProjectRow key={p.id} project={p} />)}
            </ul>
          </>
        )}
      </div>
    </section>
  );
}
