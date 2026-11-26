import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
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
  const cvHref = safeHref(profile.cvUrl);
  const mailHref = safeHref(`mailto:${profile.email}`, { allowMailto: true });
  return (
    <section className="hero hero--collage" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text grid hero__grid">
          <div className="hero__text span-5">
            <p className="hero__kicker">{profile.name}, {profile.headline}</p>
            <h1 id="hero-h">{siteCopy.hero.heading}</h1>
            <p className="hero__lead">{profile.intro}</p>
            <div className="btn-row">
              {projects.length > 0 && <a className="btn btn--primary" href="#work">{siteCopy.hero.primary}{ARROW}</a>}
              {cvHref && (
                <a className="btn btn--secondary" href={cvHref}>{siteCopy.hero.secondary}</a>
              )}
            </div>
            <p className="hero__meta">
              {status && <span className="hero__status">{status}</span>}
              {profile.location && <span>{profile.location}</span>}
              {mailHref && <a className="link" href={mailHref}>{siteCopy.hero.emailLabel}</a>}
            </p>
          </div>
          {projects.length > 0 && (
            <div className="hero__art span-6 start-7" role="img" aria-label={`${siteCopy.hero.stageTitle}: ${projects.map((p) => p.title).join(", ")}`}>
              <div className="ly-piece ly-piece--main hero-win" aria-hidden="true">
                <div className="hero-win__bar">
                  <span className="hero-win__dots"><i /><i /><i /></span>
                  <span className="hero-win__title"><svg className="ic ic-svg ic-16" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" /></svg>{siteCopy.hero.stageTitle}</span>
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
