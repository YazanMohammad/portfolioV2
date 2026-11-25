import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import "./site.css";

export type NavSection = { id: string; label: string };

/** nav-cards: the Work word opens a panel of cards, one per real project; Contact is the one filled button. */
export function Nav({
  sections,
  name = "",
  projects = [],
}: {
  sections: NavSection[];
  name?: string;
  projects?: PublicContent["projects"];
}) {
  const links = sections.filter((s) => s.id !== "contact");
  const contact = sections.find((s) => s.id === "contact");
  return (
    <header className="nav">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">{siteCopy.skipLink}</a>
        <a className="nav__logo" href="#top"><span className="mark" data-mark="arc" aria-hidden="true" />{name}</a>
        <nav className="nav__links" aria-label={siteCopy.mainNavLabel}>
          {links.map((s) => (
            <div className="nav__item" key={s.id}>
              <a className="nav__link" href={`#${s.id}`}>{s.label}</a>
              {s.id === "work" && projects.length > 0 && (
                <div className="nav__menu">
                  <div className="wrap grid">
                    {projects.slice(0, 3).map((p) => (
                      <a className="menu-card span-4" href="#work" key={p.id}>
                        <div className="panel" aria-hidden="true">{p.technologies.slice(0, 3).map((t) => <i key={t}>{t}</i>)}</div>
                        <span className="t-card">{p.title}</span>
                        <span className="t-small muted">{p.category}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>
        {contact && (
          <div className="nav__actions">
            <a className="btn btn--primary" href={`#${contact.id}`}>{contact.label}</a>
          </div>
        )}
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label={siteCopy.menuLabel}>
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  );
}
