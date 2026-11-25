import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { refreshKit, setKitEnabled } from "@/lib/site/kit";
import { sectionsPresent } from "@/lib/site/sections";
import { Footer } from "./Footer";
import { Nav, type NavSection } from "./Nav";

/** Only the sections that will exist on the page, in page order. Contact is always there (the close). */
export function navSections(content: PublicContent): NavSection[] {
  const n = siteCopy.nav;
  const has = sectionsPresent(content);
  const list: (NavSection | false)[] = [
    has.work && { id: "work", label: n.work },
    has.experience && { id: "experience", label: n.experience },
    has.skills && { id: "skills", label: n.skills },
    has.about && { id: "about", label: n.about },
    { id: "contact", label: n.contact },
  ];
  return list.filter((s): s is NavSection => s !== false);
}

/** Content for pages that show only the close (Project, NotFound): no section links beyond Contact. */
export function blankLayoutContent(content: PublicContent): PublicContent {
  return { ...content, projects: [], experience: [], education: [], skills: [], profile: { ...content.profile, about: "" } };
}

export function SiteLayout({
  children,
  content,
  contactForm,
  moment = false,
}: {
  children: ReactNode;
  content: PublicContent;
  /** Slot for the contact form (Task 9); rendered in the dealt close. */
  contactForm?: ReactNode;
  /** The dealt letters-assemble close. Home only; every other page gets a plain one-screen footer. */
  moment?: boolean;
}) {
  const [location] = useLocation();

  useEffect(() => {
    setKitEnabled(true);
    return () => setKitEnabled(false);
  }, []);

  // after the markup is committed: system.js / layout.js bind once, the refresh covers later markup
  useEffect(() => {
    void refreshKit();
  }, [content, location]);

  const sections = navSections(content);
  return (
    <>
      <Nav sections={sections} name={content.profile.name} projects={content.projects} />
      <main id="top">{children}</main>
      <Footer profile={content.profile} sections={sections} contactForm={contactForm} moment={moment} />
    </>
  );
}
