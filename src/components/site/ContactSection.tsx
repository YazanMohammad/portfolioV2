import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { safeHref } from "@/lib/site/safe-href";
import { ContactForm } from "./ContactForm";

/** Row-one content for Footer.contactForm; never mount as a separate #contact section.
 * <Footer profile={profile} contactForm={<ContactSection profile={profile} />} />
 * Footer owns the contact heading, lead and the only #contact anchor.
 */
export function ContactSection({ profile }: { profile: PublicContent["profile"] }) {
  const mailHref = safeHref(`mailto:${profile.email}`, { allowMailto: true });
  return (
    <div className="stack-6">
      <ContactForm />
      {mailHref && <p>{siteCopy.contact.emailPrefix} <a href={mailHref}>{profile.email}</a></p>}
    </div>
  );
}
