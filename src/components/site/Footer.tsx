import type { CSSProperties, ReactNode } from "react";
import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
import type { NavSection } from "./Nav";

type Profile = PublicContent["profile"];

const ARROW = (
  <svg className="m-arrow" viewBox="0 0 12 12" aria-hidden="true">
    <path className="m-arrow__stem" d="M1 6h8" />
    <path className="m-arrow__head" d="M4.5 2.5 8 6l-3.5 3.5" />
  </svg>
);

/** close-type (the contact heading and lead, plus a slot for the form) over footer-dark. */
export function Footer({
  profile,
  sections = [],
  contactForm,
  moment = false,
}: {
  profile: Profile;
  sections?: NavSection[];
  /** Task 9 puts the contact form here; until then the close shows the one big mail button. */
  contactForm?: ReactNode;
  /** Mount the dealt letters-assemble moment on the close h2 (two screens tall). Off by default. */
  moment?: boolean;
}) {
  const githubHref = safeHref(profile.githubUrl);
  const linkedinHref = safeHref(profile.linkedinUrl);
  const mailHref = safeHref(`mailto:${profile.email}`, { allowMailto: true });
  const elsewhere = [
    githubHref && { href: githubHref, label: siteCopy.footer.github },
    linkedinHref && { href: linkedinHref, label: siteCopy.footer.linkedin },
    mailHref && { href: mailHref, label: siteCopy.footer.email },
  ].filter((l): l is { href: string; label: string } => Boolean(l));
  const links = sections.filter((s) => s.id !== "contact");
  return (
    <footer className="footer closing footer--dark ground-inverse" id="contact" aria-labelledby="close-h"
      {...(moment ? { "data-moment": "letters-assemble", style: { "--h": 2 } as CSSProperties } : {})}>
      <div className="wrap">
        <div className="closing__cta close--type">
          <div className="section-head">
            <h2 id="close-h" className={moment ? "mo-la__type" : undefined}>{siteCopy.contact.heading}</h2>
            <p className={moment ? "mo-la__sub" : undefined}>{siteCopy.contact.lead}</p>
          </div>
          {contactForm ?? (mailHref && (
            <a className="btn btn--primary btn--xl btn--wide" href={mailHref}>{siteCopy.hero.emailLabel}{ARROW}</a>
          ))}
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top"><span className="mark" data-mark="arc" aria-hidden="true" />{profile.name}</a>
              <p className="footer__lede">{profile.headline}</p>
            </div>
            {links.length > 0 && (
              <div className="span-2 start-7 footer__col">
                <h3>{siteCopy.footer.sections}</h3>
                <ul>{links.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.label}</a></li>)}</ul>
              </div>
            )}
            <div className="span-2 footer__col">
              <h3>{siteCopy.footer.elsewhere}</h3>
              <ul>{elsewhere.map((l) => <li key={l.label}><a href={l.href}>{l.label}</a></li>)}</ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>&copy; {new Date().getFullYear()} {siteCopy.footer.rights}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
