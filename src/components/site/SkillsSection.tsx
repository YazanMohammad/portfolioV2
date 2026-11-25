import type { PublicContent } from "@shared/index";
import icons from "@/content/icons.json";
import { siteCopy } from "@/content/copy";
import "@/styles/skills.css";

type Skill = PublicContent["skills"][number];

function groupByCategory(skills: Skill[]): [string, Skill[]][] {
  const map = new Map<string, Skill[]>();
  for (const s of skills) map.set(s.category, [...(map.get(s.category) ?? []), s]);
  return [...map];
}

/** tile/parts recipe: a real tool icon in a soft tile next to its name, one list per group. No levels. */
export function SkillsSection({ skills }: { skills: Skill[] }) {
  if (skills.length === 0) return null;
  const known = new Set<string>(icons);
  return (
    <section className="section" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <h2 id="skills-h">{siteCopy.skills.heading}</h2>
        <div className="skills">
          {groupByCategory(skills).map(([category, items]) => (
            <div className="skills__group" key={category}>
              <h3 className="t-label muted">{category}</h3>
              <ul className="skills__list">
                {items.map((s) => (
                  <li className="skills__item" key={s.id}>
                    {s.iconSlug && known.has(s.iconSlug) && (
                      <span className="ic-tile ic-tile--40">
                        <img className="ic ic-24" src={`/icons/${s.iconSlug}.svg`} alt="" width={24} height={24} loading="lazy" />
                      </span>
                    )}
                    <span>{s.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
