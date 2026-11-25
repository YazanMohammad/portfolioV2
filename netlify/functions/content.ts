import { db } from "../../db/client";
import { education, experience, profile, projects, skills } from "../../db/schema";
import { handle, json, notFound, publicCacheHeaders, toPublicContent } from "../../server/index";

export const config = { path: "/api/content", method: "GET" };

export default handle(async (req) => {
  if (req.method !== "GET") throw notFound();
  const [owner] = await db.select().from(profile).limit(1);
  if (!owner) throw notFound();
  const [projectRows, experienceRows, educationRows, skillRows] = await Promise.all([
    db.select().from(projects), db.select().from(experience),
    db.select().from(education), db.select().from(skills),
  ]);
  return json(toPublicContent({ profile: owner, projects: projectRows, experience: experienceRows,
    education: educationRows, skills: skillRows }), { headers: publicCacheHeaders(["content"]) });
});
