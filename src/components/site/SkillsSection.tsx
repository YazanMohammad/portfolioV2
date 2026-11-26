import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
export function SkillsSection({skills}:{skills:PublicContent["skills"]}) {
  if(!skills.length) return null;
  const groups = new Map<string, PublicContent["skills"]>();
  for (const skill of skills) groups.set(skill.category, [...(groups.get(skill.category) ?? []), skill]);
  return <section className="section skills-band" id="skills" tabIndex={0} aria-labelledby="skills-h"><div className="wrap editorial-grid">
    <div className="section-heading"><p className="eyebrow">03 / Tools</p><h2 id="skills-h">{siteCopy.skills.heading}</h2></div>
    <div className="skills-list">{Array.from(groups,([category,items])=><div className="skills__group" key={category}><h3>{category}</h3><ul>{items.map(s=><li key={s.id}>{s.name}</li>)}</ul></div>)}</div>
  </div><div className="skills-marquee" aria-hidden="true"><div className="skills-marquee__track">{[0,1].map(copy => <span className="skills-marquee__copy" key={copy}>{skills.map(skill => <span key={skill.id}>{skill.name}<i> / </i></span>)}</span>)}</div></div></section>;
}
