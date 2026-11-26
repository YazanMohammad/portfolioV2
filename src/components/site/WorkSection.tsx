import type { ProjectCard as ProjectCardData } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { ProjectCard } from "./ProjectCard";
import { ProjectWindow } from "./ProjectWindow";
import "@/styles/work.css";

export function WorkSection({ projects }: { projects: ProjectCardData[] }) {
  if (projects.length === 0) return null;
  const lead = projects.find((p) => p.featured) ?? projects[0];
  const rest = projects.filter((p) => p !== lead);
  const head = <h2 id="work-h">{siteCopy.work.heading}</h2>;
  // Plan: two screens when there are more projects (kit .g2: screen 1 the h2 and the window, screen 2
  // the open cards). Each screen is a .group, so the window's .fill only shares its own screen's room.
  if (rest.length === 0) {
    return (
      <section className="section" id="work" aria-labelledby="work-h">
        <div className="wrap">{head}<ProjectWindow project={lead} /></div>
      </section>
    );
  }
  return (
    <section className="section g2 g2m" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="group">{head}<ProjectWindow project={lead} /></div>
        <div className="group">
          <h3 className="work-more">{siteCopy.work.moreHeading}</h3>
          <div className="grid work-grid">
            {rest.map((p) => <ProjectCard key={p.id} project={p} />)}
          </div>
        </div>
      </div>
    </section>
  );
}
