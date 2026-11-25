import type { PublicContent } from "@shared/index";
import { siteCopy } from "@/content/copy";
import { paragraphs } from "@/lib/site/format";
import { PhotoSlot } from "./PhotoSlot";

export function AboutSection({ profile }: { profile: PublicContent["profile"] }) {
  const text = paragraphs(profile.about);
  if (!text.length) return null;
  return (
    <section className="section" id="about" aria-labelledby="about-h">
      <div className="wrap grid">
        <div className="span-7 stack-6">
          <h2 id="about-h">{siteCopy.about.heading}</h2>
          {text.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>
        <div className="span-4 start-9"><PhotoSlot profile={profile} size="about" /></div>
      </div>
    </section>
  );
}
