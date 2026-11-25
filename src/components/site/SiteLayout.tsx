import { useEffect, type ReactNode } from "react";
import { useLocation } from "wouter";
import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { refreshKit, setKitEnabled } from "@/lib/site/kit";
import { Footer } from "./Footer";
import { Nav, type NavSection } from "./Nav";

/** Only the sections that will exist on the page, in page order. Contact is always there (the close). */
export function navSections(content: PublicContent): NavSection[] {
  const n = siteCopy.nav;
  const list: (NavSection | false)[] = [
    content.projects.length > 0 && { id: "work", label: n.work },
    content.experience.length + content.education.length > 0 && { id: "experience", label: n.experience },
    content.skills.length > 0 && { id: "skills", label: n.skills },
    content.profile.about.trim().length > 0 && { id: "about", label: n.about },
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
}: {
  children: ReactNode;
  content: PublicContent;
  /** Slot for the contact form (Task 9); rendered in the dealt close. */
  contactForm?: ReactNode;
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
      <Footer profile={content.profile} sections={sections} contactForm={contactForm} />
    </>
  );
}
