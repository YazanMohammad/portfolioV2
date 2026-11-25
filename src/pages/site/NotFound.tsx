import { ContactSection } from "@/components/site/ContactSection";
import { SiteLayout } from "@/components/site/SiteLayout";
import { siteCopy } from "@/content/copy";
import { useSiteContent } from "@/lib/site/use-content";

export default function NotFound({ project = false }: { project?: boolean } = {}) {
  const { content } = useSiteContent();
  const copy = project ? siteCopy.project.notFound : siteCopy.notFound;
  // SiteLayout derives its sections from content; only the close exists on this page.
  const layoutContent = { ...content, projects: [], experience: [], education: [], skills: [], profile: { ...content.profile, about: "" } };
  return (
    <SiteLayout content={layoutContent} contactForm={<ContactSection profile={content.profile} />}>
      <title>{`${copy.heading} | ${content.profile.name}`}</title>
      <meta name="description" content={copy.line} />
      <section className="section">
        <div className="wrap stack-6">
          <h1>{copy.heading}</h1>
          <p className="measure">{copy.line}</p>
          <a className="link" href="/">{copy.action}</a>
        </div>
      </section>
    </SiteLayout>
  );
}
