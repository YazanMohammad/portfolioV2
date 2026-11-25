// All public-site copy lives here. Pure TS with no imports, so the backend seed can import
// PROFILE_INTRO and PROFILE_ABOUT by relative path.

export const PROFILE_INTRO =
  "I'm an AI engineer in Jordan. I build web apps with React and ASP.NET Core, and I work with LLMs.";

export const PROFILE_ABOUT = [
  "I write TypeScript, Python and C#. I build web apps from the database to the screen, with React on the front and ASP.NET Core and MS SQL Server behind it.",
  "Before that I was a software engineering intern at Xocialive in Jordan, from Sep 2024 to Jan 2025. I built and maintained web apps with React, ASP.NET Core and MS SQL Server, helped on the backend, tuned database queries and worked with the team on the UI.",
  "I studied computer science at Zarqa University. I'm open to full-time roles and freelance projects, and the form below reaches me.",
].join("\n\n");

export const siteCopy = {
  skipLink: "Skip to content",
  menuLabel: "Menu",
  mainNavLabel: "Main",
  nav: {
    work: "Work",
    experience: "Experience",
    skills: "Skills",
    about: "About",
    contact: "Contact",
  },
  hero: {
    heading: "AI engineer who builds software for teams",
    primary: "See my work",
    secondary: "Download CV",
    emailLabel: "Email me",
    stageTitle: "Projects",
  },
  work: {
    heading: "Selected work",
    moreHeading: "More projects",
    viewProject: "See the project",
    viewCode: "See the code",
    viewLive: "See it live",
  },
  timeline: {
    heading: "Experience and education",
    experience: "Experience",
    education: "Education",
    now: "Now",
  },
  skills: { heading: "Skills" },
  about: { heading: "About" },
  contact: {
    heading: "Write to me",
    lead: "Write to me about a full-time role or a freelance project.",
    labels: { name: "Name", email: "Email", subject: "Subject", message: "Message" },
    submit: "Send message",
    sending: "Sending message",
    sent: "Your message is sent. I will read it and reply by email.",
    networkError: "The message did not send. Check your connection and try again.",
    rateLimited: "Too many messages from this connection. Try again in a few minutes.",
    emailPrefix: "Or email",
  },
  project: {
    back: "See all work",
    stack: "Stack",
    role: "Role",
    links: "Links",
    notFound: {
      heading: "Project not found",
      line: "This project is not on the site. The list of projects is one click away.",
      action: "See all work",
    },
    loadError: "The project did not load. Reload the page to try again.",
  },
  notFound: {
    heading: "Page not found",
    line: "This address does not lead anywhere. The work is on the home page.",
    action: "See my work",
  },
  footer: { rights: "Yazan Mohammad. All rights reserved.", sections: "On this page", elsewhere: "Elsewhere", github: "GitHub", linkedin: "LinkedIn", email: "Email" },
};
