import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { formatRange } from "@/lib/site/format";
import "@/styles/timeline.css";

type Experience = PublicContent["experience"][number];
type Education = PublicContent["education"][number];

/** kit glyphs (icons/demo ui-code-xml, ui-graduation-cap), one-colour, taking the accent: a real icon per group, no words */
const GLYPH = {
  experience: <path d="m18 16l4-4l-4-4M6 8l-4 4l4 4m8.5-12l-5 16" />,
  education: <><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0zM22 10v6" /><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5" /></>,
};

function Glyph({ name }: { name: keyof typeof GLYPH }) {
  return (
    <svg className="ic ic-svg ic-24 ic-accent" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {GLYPH[name]}
    </svg>
  );
}

function Meta({ parts }: { parts: (string | null)[] }) {
  const shown = parts.filter((p): p is string => Boolean(p));
  if (shown.length === 0) return null;
  return <div className="t-small muted timeline__meta">{shown.map((p) => <span key={p}>{p}</span>)}</div>;
}

function Range({ value }: { value: string | null }) {
  return value ? <span className="rows__value">{value}</span> : null;
}

/** timeline-rail recipe: the dated rows sit in one kit panel, a still dot on the rail before each row. API order is kept. */
export function TimelineSection({ experience, education }: { experience: Experience[]; education: Education[] }) {
  if (experience.length === 0 && education.length === 0) return null;
  const t = siteCopy.timeline;
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <h2 id="experience-h">{t.heading}</h2>
        <div className="timeline fill ui ui-panel">
        {experience.length > 0 && (
          <div className="timeline__group">
            <h3><Glyph name="experience" />{t.experience}</h3>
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
            <h3><Glyph name="education" />{t.education}</h3>
            <ul className="rows">
              {education.map((e) => (
                <li key={e.id}>
                  <span className="rows__name">{e.degree}</span>
                  <Range value={formatRange(e.startDate, e.endDate, false)} />
                  <Meta parts={[e.school, e.location]} />
                  {e.description && <div className="timeline__note">{e.description}</div>}
                </li>
              ))}
            </ul>
          </div>
        )}
        </div>
      </div>
    </section>
  );
}
