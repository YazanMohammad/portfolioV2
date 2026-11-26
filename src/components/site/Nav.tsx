import { useId, useRef, useState } from "react";
import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import "./site.css";
export type NavSection = { id: string; label: string };
export function Nav({ sections, name = "" }: { sections: NavSection[]; name?: string; projects?: PublicContent["projects"] }) {
  const [open,setOpen]=useState(false);
  const id=useId();
  const toggle=useRef<HTMLButtonElement>(null);
  return <header className="nav"><div className="wrap nav__bar">
    <a className="skip-link" href="#top">{siteCopy.skipLink}</a>
    <a className="nav__logo" href="/#top">{name}</a>
    <button ref={toggle} className="nav__toggle" type="button" aria-expanded={open} aria-controls={id} aria-label={siteCopy.menuLabel} onClick={()=>setOpen(!open)}> {open ? "Close −" : "Index +"}</button>
    <nav id={id} className={`nav__links${open ? " is-open" : ""}`} aria-label={siteCopy.mainNavLabel} onKeyDown={e=>{if(e.key==="Escape"){setOpen(false);toggle.current?.focus();}}}>
      {sections.map(s=><a key={s.id} href={`#${s.id}`} onClick={()=>setOpen(false)}>{s.label}</a>)}
    </nav>
  </div></header>;
}
