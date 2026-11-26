import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
export function SkillsSection({skills}:{skills:PublicContent["skills"]}) {
  if(!skills.length) return null;
  const groups = new Map<string, PublicContent["skills"]>();
  for (const skill of skills) groups.set(skill.category, [...(groups.get(skill.category) ?? []), skill]);
  return <section className="section" id="skills" aria-labelledby="skills-h"><div className="wrap editorial-grid">
    <div className="section-heading"><p className="eyebrow">03 / Tools</p><h2 id="skills-h">{siteCopy.skills.heading}</h2></div>
    <div className="skills-list">{Array.from(groups,([category,items])=><div className="skills__group" key={category}><h3>{category}</h3><ul>{items.map(s=><li key={s.id}>{s.name}</li>)}</ul></div>)}</div>
  </div></section>;
}
