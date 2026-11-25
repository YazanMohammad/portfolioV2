import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PublicContent, ProjectCard as ProjectCardData } from "@shared/index";
import fallback from "@/content/fallback.json";
import { fileUrl } from "@/lib/api";
import { WorkSection } from "./WorkSection";
import { ProjectFrame } from "./ProjectFrame";
import { readFileSync } from "node:fs";
const workCss = readFileSync("src/styles/work.css", "utf8");

const base = (fallback as unknown as PublicContent).projects[0] as ProjectCardData;
let n = 0;
const make = (over: Partial<ProjectCardData> = {}): ProjectCardData => ({
  ...base, id: ++n, featured: true, imageKey: null, imageAlt: null, liveUrl: null, githubUrl: null, ...over,
});

describe("WorkSection", () => {
  it("renders nothing for no projects", () => {
    const { container } = render(<WorkSection projects={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("is the #work section", () => {
    const { container } = render(<WorkSection projects={[make()]} />);
    expect(container.querySelector("section#work")).not.toBeNull();
  });

  it("shows an image with its alt when imageKey is set", () => {
    const { container } = render(<WorkSection projects={[make({ imageKey: "k", imageAlt: "Chat app screen" })]} />);
    const img = container.querySelector("img")!;
    expect(img).toHaveAttribute("src", fileUrl("k"));
    expect(img).toHaveAttribute("alt", "Chat app screen");
  });

  it("shows a labelled stand-in without an image", () => {
    const p = make({ technologies: ["t1", "t2", "t3", "t4", "t5", "t6"] });
    render(<ProjectFrame project={p} />);
    const frame = screen.getByRole("img", { name: p.title });
    expect(frame).toHaveTextContent(p.category);
    expect(frame).toHaveTextContent("t5");
    expect(frame).not.toHaveTextContent("t6");
  });

  it("renders no external link when both urls are null", () => {
    const { container } = render(<WorkSection projects={[make(), make({ slug: "b", featured: false })]} />);
    expect(container.querySelector('a[href^="http"]')).toBeNull();
    expect(container.querySelectorAll("a:not([href]), a[href='']")).toHaveLength(0);
  });

  it("opens external links safely", () => {
    const { container } = render(<WorkSection projects={[make({ liveUrl: "https://x.com/", githubUrl: "https://github.com/a/b" })]} />);
    const links = container.querySelectorAll('a[href^="http"]');
    expect(links).toHaveLength(2);
    links.forEach((a) => {
      expect(a).toHaveAttribute("rel", "noopener noreferrer");
      expect(a).toHaveAttribute("target", "_blank");
    });
  });

  it("lists technologies, and no ul when empty", () => {
    const { container, unmount } = render(<WorkSection projects={[make({ technologies: ["React", "C#"] })]} />);
    expect(within(container.querySelector("ul.tags")!).getAllByRole("listitem")).toHaveLength(2);
    unmount();
    const r = render(<WorkSection projects={[make({ technologies: [] })]} />);
    expect(r.container.querySelector("ul")).toBeNull();
  });

  it("renders non-featured as cards in order and links to the project page", () => {
    const rows = [make({ slug: "one", title: "One", featured: false }), make({ slug: "two", title: "Two", featured: false })];
    const { container } = render(<WorkSection projects={[make({ slug: "portfolio-v1", title: "Big" }), ...rows]} />);
    const items = container.querySelectorAll(".project-card");
    expect([...items].map((i) => i.querySelector("h3")!.textContent)).toEqual(["One", "Two"]);
    expect(screen.getByRole("link", { name: "Big" })).toHaveAttribute("href", "/projects/portfolio-v1");
    expect(screen.getByRole("link", { name: "Two" })).toHaveAttribute("href", "/projects/two");
  });

  it("first project renders in the app window", () => {
    const { container } = render(<WorkSection projects={[make({ slug: "a", title: "Alpha", featured: false }), make({ slug: "b", title: "Beta", featured: true })]} />);
    const win = container.querySelector(".ui.app.fill")!;
    expect(win).not.toBeNull();
    expect(win.querySelectorAll(".app__pane")).toHaveLength(2);
    expect(within(win as HTMLElement).getByRole("link", { name: "Beta" })).toBeInTheDocument();
    expect(container.querySelectorAll(".ui.app")).toHaveLength(1);
  });

  it("first project is the window when none is featured", () => {
    const { container } = render(<WorkSection projects={[make({ title: "Alpha", featured: false }), make({ title: "Beta", featured: false })]} />);
    expect(within(container.querySelector(".ui.app")! as HTMLElement).getByRole("link", { name: "Alpha" })).toBeInTheDocument();
  });

  it("other projects render as cards after it", () => {
    const { container } = render(<WorkSection projects={[make({ title: "Big" }), make({ title: "One", featured: false }), make({ title: "Two", featured: false })]} />);
    const cards = container.querySelectorAll(".card.card--open");
    expect([...cards].map((c) => c.querySelector("h3")!.textContent)).toEqual(["One", "Two"]);
    const win = container.querySelector(".ui.app")!;
    expect(win.compareDocumentPosition(cards[0]) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("image sits in a ratio frame", () => {
    const { container } = render(<WorkSection projects={[make({ imageKey: "k", imageAlt: "x" })]} />);
    const img = container.querySelector("img")!;
    expect(img).toHaveClass("frame__img");
    expect(img.parentElement).toHaveClass("frame");
    expect(img.parentElement).toHaveClass("project-frame--ratio");
  });

  it("lead window has the recipe chrome and panes", () => {
    const { container } = render(<WorkSection projects={[make({ title: "Lead", imageKey: "k", imageAlt: "x" })]} />);
    const win = container.querySelector(".ui.app.fill")!;
    const panes = [...win.children];
    expect(panes.map((p) => p.className)).toEqual(["app__pane app__pane--list", "app__pane app__pane--open"]);
    const list = panes[0].firstElementChild!;
    expect(list).toHaveClass("ui-panel", "ui-win");
    expect(list.querySelector(":scope > .ui-win__bar > .ui-dots")).not.toBeNull();
    expect(list.querySelector(".ui-win__crumb")).toHaveTextContent("Lead");
    expect(panes[1].querySelector(":scope > .ui-head")).not.toBeNull();
    expect(panes[1].querySelector(":scope > .frame > img.frame__img")).not.toBeNull();
    expect(win).not.toHaveAttribute("role");
  });

  it("open card has a direct .panel child", () => {
    const { container } = render(<WorkSection projects={[make(), make({ imageKey: "k", imageAlt: "x", featured: false })]} />);
    const card = container.querySelector(".card.card--open")!;
    const panel = card.querySelector(":scope > .panel")!;
    expect(panel).not.toBeNull();
    expect(card.lastElementChild).toBe(panel);
    expect(panel.querySelector(":scope > .frame > img.frame__img")).not.toBeNull();
    expect(card.matches(".card--open:not(.m-nolift)")).toBe(true);
  });

  it("is two screens of kit groups when there are more projects, the window in the first", () => {
    const { container } = render(<WorkSection projects={[make({ title: "Big" }), make({ title: "One", featured: false })]} />);
    const section = container.querySelector("section#work")!;
    expect(section).toHaveClass("g2");
    const groups = section.querySelectorAll(":scope > .wrap > .group");
    expect(groups).toHaveLength(2);
    expect(groups[0].querySelector(":scope > .app.fill")).not.toBeNull();
    expect(groups[1].querySelector(".card--open")).not.toBeNull();
  });

  it("is one screen with the window alone", () => {
    const { container } = render(<WorkSection projects={[make()]} />);
    const section = container.querySelector("section#work")!;
    expect(section).not.toHaveClass("g2");
    expect(section.querySelector(":scope > .wrap > .app.fill")).not.toBeNull();
  });

  // CSS guard (no layout engine): the kit's .fill is flex: 1 1 0 + min-height: 0 and the recipe's panes clip,
  // so without a content floor the window can shrink to 0 and hide the project.
  it("window css gives the clipping .fill a content floor", () => {
    const css = workCss.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/\.app > \.app__pane \{[^}]*overflow: hidden/);
    expect(css).toMatch(/\.project-window\.app\.ui\.fill \{[^}]*min-height: auto/);
  });

  it("card has the kit hover hook", () => {
    const { container } = render(<WorkSection projects={[make(), make({ imageKey: "k", imageAlt: "x", featured: false })]} />);
    const card = container.querySelector(".card")!;
    expect(card.querySelector(".frame")).not.toBeNull();
    expect(card.querySelector("img.frame__img")).not.toBeNull();
    expect(card).not.toHaveClass("m-nolift");
  });
});
