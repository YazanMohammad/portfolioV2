Kind: software
Deal: hero collage (--has ui) · palette blue-black-cornflower (near-black ground and one sky-blue accent: the editor room an AI and software engineer works in) · type instrument (Instrument Sans + DM Mono, self-hosted) · radius sharp · nav nav-cards (dealt again from nav-mega: one page, five links; panel cards are app fragments) · footer footer-dark (dealt again from footer-statement: tech only) · close close-type · rhythm space · buttons arrow · mark arc · moment letters-assemble (dealt again from counter-rolls: no figures allowed). Full record: deal.md.

# Brief

Sold: one person's engineering work and his availability. Yazan Mohammad, AI engineer in Jordan, open to full-time roles and freelance projects.
Buyers: a recruiter or hiring manager (is he worth an interview), a client (can he build my product), an engineer (what has he built, can I read the code).
Main action: "See my work" (filled button; same words in nav, hero and close). Secondary: "Download CV", shown only when a CV is uploaded.
Category line for the gate: "software and AI engineer portfolio".

# Real material (the only facts)

- No photo, no logo, no company for the AI Engineer role, no dates for it.
- Three projects: Portfolio V1, Chat App, Tic-Tac-Toe.
- One internship: Xocialive, Jordan, Sep 2024 to Jan 2025.
- Degree: B.S. Computer Science, Zarqa University, 2021 to 2024, GPA 76.1%.
- Email ybmoh03@gmail.com, GitHub @YazanMohammad. CV link only when uploaded.
- Never written: the AI role's employer or start date, years of experience, project counts, any metric, the RFP/tender/OCR work.

# Fact sheet (copy-voice.md section 1)

What it is: The portfolio of Yazan Mohammad, an AI engineer in Jordan who builds web apps.
For whom: recruiters and clients hiring for full-time or freelance software work. Not for: anyone who needs a mobile or hardware specialist (nothing in the facts says he does either; not stated on the page).
What they do today instead: n/a (no invented enemy).
True difference: he builds the whole app: React front end, ASP.NET Core back end, SQL Server database, and works with LLMs. Proof: Chat App is live and its code is public; Portfolio V1 is live at yznmoh.com.
Customer words: none given. No quotes, no testimonials.
Numbers: GPA 76.1% (kept in the timeline only), Sep 2024 to Jan 2025, 2021 to 2024. Nothing else.
People: Yazan Mohammad only.
Odd true details: Portfolio V1 has its own admin dashboard (the page you are reading is V2 of it).
A limit: none stated in the facts; none invented. The AI Engineer role has no company or dates on the page (unknown).
Offer: full-time and freelance; the one action is to see the work, then write.

# Voice card (copy-voice.md section 2)

Voice: facts only (copy-registers.md 1), with one move from hurried (12): first person, short, no CV-speak
Pairs: plain, not cold; direct, not boastful
Person: "I" for the work and availability; the project is the subject in project lines
Sentences: mostly 8 to 16 words; one long one in About where it lists the internship work
Humour: none
House words: "web apps", "AI engineer", "work" (never "solutions", "products", "journey")
Never: virtue words about myself, adjectives for skill, years of experience, counts, metrics, pun on the name, a strip of claims

# Page shape

hero: what he is, where, open to work. One hard fact: Jordan (place) and open to full-time and freelance.
work: three projects, from the database content (not written here).
experience and education: timeline from the database.
skills: list, no levels.
about: PROFILE_ABOUT.
contact: form plus email line.


# Screens (one line per section)

- hero: collage hero. Idea: what he is, where, open to work. Picture: use, the `app-frame`-style window showing a project's live HTML UI. Screens: 1. Main action "See my work".
- work: selected work (app-frame, `cards.md`). Idea: three real projects, the first big in one app window, the rest as open cards. Picture: use (UI from the project's own screenshots/HTML, no stock). Screens: 2.
- timeline: experience and education. Idea: one internship and one degree. Picture: type (the dated rows themselves). Screens: 1. Calm section after two visual ones.
- skills: skills. Idea: tool icons by group, no levels. Picture: parts (real tool icons). Screens: 1.
- about: about. Idea: PROFILE_ABOUT in three short paragraphs. Picture: slot (a portrait frame for a photo he supplies later, hidden until uploaded; no stand-in face). Screens: 1.
- contact (in the close, `footer.closing` with close-type): form plus email line. Picture: the big button/name set wide. Screens: 1.
- Moment: `letters-assemble` needs a statement of 2 to 5 words set very large. Held by the close's h2 on scroll. Statement settled in Task 11: the close h2 "Write to me".

- Moment section (Task 11): `letters-assemble` is mounted on the home close only (`moment` prop on Footer/SiteLayout, default off; Project and NotFound get a plain one-screen footer) (`footer.closing#contact`, `data-moment`, two screens via `--h: 2`). Its statement is the close h2 "Write to me" (3 words, `siteCopy.contact.heading`); the lead line sits under it as `.mo-la__sub`. Markup follows `assets/moments/letters-assemble/demo.html` and `moment.js`; the loader runs through `src/lib/site/kit.ts`.
