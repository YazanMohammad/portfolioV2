import type { ProjectCard } from "@shared/index";
import { ProjectFrame } from "./ProjectFrame";
import { ProjectText } from "./ProjectCard";

/**
 * The first project, big: the kit's app-frame (sections-library.md, app-frame), one window across the wrap.
 * List pane: the `window` fragment (its bar of dots and crumb, then the project's words).
 * Open pane: the open item, its own header as the chrome, then the picture.
 * No role="img": the window holds real links.
 */
export function ProjectWindow({ project }: { project: ProjectCard }) {
  return (
    <div className="ui app fill project-window">
      <div className="app__pane app__pane--list">
        <div className="ui-panel ui-win project-window__win">
          <div className="ui-win__bar" aria-hidden="true">
            <span className="ui-dots"><i /><i /><i /></span>
            <span className="ui-win__crumb">{project.category} <i>/</i> <b>{project.title}</b></span>
          </div>
          <div className="project-window__text"><ProjectText project={project} /></div>
        </div>
      </div>
      <div className="app__pane app__pane--open">
        <div className="ui-head project-window__head" aria-hidden="true">
          <span className="ui-title">{project.title}</span>
          <span className="ui-spacer" />
          <span className="ui-meta">/projects/{project.slug}</span>
        </div>
        <ProjectFrame project={project} />
      </div>
    </div>
  );
}
