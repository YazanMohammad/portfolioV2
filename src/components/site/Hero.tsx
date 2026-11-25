import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import "./site.css";

type Profile = PublicContent["profile"];

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

/** The dealt `collage` hero. Same structure as the static shell in index.html, so the swap moves nothing. */
export function Hero({ profile, projects = [] }: { profile: Profile; projects?: PublicContent["projects"] }) {
  const status = profile.availabilityText;
  return (
    <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <p className="hero__kicker">{profile.name}, {profile.headline}</p>
            <h1 id="hero-h">{siteCopy.hero.heading}</h1>
            <p className="hero__lead">{profile.intro}</p>
            <div className="btn-row">
              <a className="btn btn--primary" href="#work">{siteCopy.hero.primary}{ARROW}</a>
              {profile.cvUrl !== null && (
                <a className="btn btn--secondary" href={profile.cvUrl}>{siteCopy.hero.secondary}</a>
              )}
            </div>
            <p className="hero__meta">
              {status && <span className="hero__status">{status}</span>}
              {profile.location && <span>{profile.location}</span>}
              <a className="link" href={`mailto:${profile.email}`}>{siteCopy.hero.emailLabel}</a>
            </p>
          </div>
          {projects.length > 0 && (
            <div className="hero__art span-6 start-7">
              <div className="ly-piece ly-piece--main hero-win" aria-hidden="true">
                <div className="hero-win__bar">
                  <span className="hero-win__dots"><i /><i /><i /></span>
                  <span>{siteCopy.hero.stageTitle}</span>
                </div>
                <ul className="hero-win__list">
                  {projects.map((p) => (
                    <li className="hero-win__row" key={p.id}>
                      <b>{p.title}</b>
                      <span>{p.summary}</span>
                      {p.technologies.length > 0 && (
                        <span className="hero-win__chips">{p.technologies.map((t) => <i key={t}>{t}</i>)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
