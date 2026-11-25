import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { formatRange } from "@/lib/site/format";
import "@/styles/timeline.css";

type Experience = PublicContent["experience"][number];
type Education = PublicContent["education"][number];

function Meta({ parts }: { parts: (string | null)[] }) {
  const shown = parts.filter((p): p is string => Boolean(p));
  if (shown.length === 0) return null;
  return <p className="t-small muted timeline__meta">{shown.map((p) => <span key={p}>{p}</span>)}</p>;
}

function Range({ value }: { value: string | null }) {
  return value ? <span className="rows__value">{value}</span> : null;
}

/** rows recipe, type picture: the dated rows are the visual. Calm section, no panels. API order is kept. */
export function TimelineSection({ experience, education }: { experience: Experience[]; education: Education[] }) {
  if (experience.length === 0 && education.length === 0) return null;
  const t = siteCopy.timeline;
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <h2 id="experience-h">{t.heading}</h2>
        {experience.length > 0 && (
          <div className="timeline__group">
            <h3 className="t-label muted">{t.experience}</h3>
            <ul className="rows">
              {experience.map((e) => (
                <li key={e.id}>
                  <span className="rows__name">{e.position}</span>
                  <Range value={formatRange(e.startDate, e.endDate, e.current)} />
                  <Meta parts={[e.company, e.location]} />
                  {e.bullets.length > 0 && <ul className="timeline__bullets">{e.bullets.map((b, i) => <li key={i}>{b}</li>)}</ul>}
                </li>
              ))}
            </ul>
          </div>
        )}
        {education.length > 0 && (
          <div className="timeline__group">
            <h3 className="t-label muted">{t.education}</h3>
            <ul className="rows">
              {education.map((e) => (
                <li key={e.id}>
                  <span className="rows__name">{e.degree}</span>
                  <Range value={formatRange(e.startDate, e.endDate, false)} />
                  <Meta parts={[e.school, e.location]} />
                  {e.description && <p>{e.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
