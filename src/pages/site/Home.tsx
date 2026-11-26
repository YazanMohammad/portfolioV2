import { AboutSection } from "@/components/site/AboutSection";
import { ContactSection } from "@/components/site/ContactSection";
import { Hero } from "@/components/site/Hero";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SkillsSection } from "@/components/site/SkillsSection";
import { TimelineSection } from "@/components/site/TimelineSection";
import { WorkSection } from "@/components/site/WorkSection";
import { sectionsPresent } from "@/lib/site/sections";
import { useSiteContent } from "@/lib/site/use-content";

/** Public editorial page; empty content sections are omitted from the page and index. */
export default function Home() {
  const { content } = useSiteContent();
  const { profile, projects, experience, education, skills } = content;
  const has = sectionsPresent(content);
  return (
    <SiteLayout content={content} contactForm={<ContactSection profile={profile} />}>
      <title>{`${profile.name}: ${profile.headline}`}</title>
      <meta name="description" content={profile.intro} />
      <Hero profile={profile} projects={projects} />
      {has.work && <WorkSection projects={projects} />}
      {has.experience && <TimelineSection experience={experience} education={education} />}
      {has.skills && <SkillsSection skills={skills} />}
      {has.about && <AboutSection profile={profile} />}
    </SiteLayout>
  );
}
