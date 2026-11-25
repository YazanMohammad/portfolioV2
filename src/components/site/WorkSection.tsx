import type { ProjectCard as ProjectCardData } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { ProjectCard } from "./ProjectCard";
import { ProjectWindow } from "./ProjectWindow";
import "@/styles/work.css";

export function WorkSection({ projects }: { projects: ProjectCardData[] }) {
  if (projects.length === 0) return null;
  const lead = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p !== lead);
  return (
    <section className="section" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <h2 id="work-h">{siteCopy.work.heading}</h2>
        <ProjectWindow project={lead} />
        {rest.length > 0 && (
          <>
            <h3 className="work-more">{siteCopy.work.moreHeading}</h3>
            <div className="grid work-grid">
              {rest.map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
