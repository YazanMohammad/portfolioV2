import type { ProjectCard } from "@shared/index";
import { ProjectFrame } from "./ProjectFrame";
import { ProjectText } from "./ProjectCard";

/** The first project, big: the kit's app-frame, one window across the wrap. Words in the list pane, the picture in the open pane. */
export function ProjectWindow({ project }: { project: ProjectCard }) {
  return (
    <div className="ui app fill project-window">
      <div className="app__pane app__pane--list project-window__text"><ProjectText project={project} /></div>
      <div className="app__pane app__pane--open"><ProjectFrame project={project} /></div>
    </div>
  );
}
