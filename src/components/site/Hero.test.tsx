import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PublicContent } from "@shared/index";
import fallback from "@/content/fallback.json";
import { siteCopy } from "@/content/copy";
import { Hero } from "./Hero";

const content = fallback as unknown as PublicContent;
const base = content.profile;
const view = (over: Partial<PublicContent["profile"]> = {}, projects = content.projects) =>
  render(<Hero profile={{ ...base, ...over }} projects={projects} />);

describe("Hero", () => {
  it("has the copy heading as the h1 and the name and headline as the kicker", () => {
    const { container } = view();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(siteCopy.hero.heading);
    expect(container.querySelector(".hero__kicker")).toHaveTextContent("Yazan Mohammad, AI Engineer");
  });

  it("points the primary action at #work", () => {
    view();
    expect(screen.getByRole("link", { name: siteCopy.hero.primary })).toHaveAttribute("href", "#work");
  });

  it("drops the primary action when there are no projects to point at", () => {
    const { container } = view({}, []);
    expect(screen.queryByRole("link", { name: siteCopy.hero.primary })).toBeNull();
    expect(container.querySelector('a[href="#work"]')).toBeNull();
  });

  it("hides Download CV without a cv and shows it with one", () => {
    const { unmount } = view({ cvUrl: null });
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
    unmount();
    view({ cvUrl: "/cv" });
    expect(screen.getByRole("link", { name: "Download CV" })).toHaveAttribute("href", "/cv");
  });

  it("javascript: cvUrl renders no Download CV link", () => {
    view({ cvUrl: "javascript:alert(1)" as unknown as "/cv" });
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
  });

  it("shows availability text only when set", () => {
    const { unmount } = view({ available: true, availabilityText: null });
    expect(screen.queryByText("Open to work")).toBeNull();
    unmount();
    view({ available: true, availabilityText: "Open to work" });
    expect(screen.getByText("Open to work")).toBeInTheDocument();
  });

  it("leaves no empty meta node when location is null", () => {
    const { container } = view({ location: null, available: false, availabilityText: null });
    expect(container.querySelector(".hero__meta:empty")).toBeNull();
    expect(container.textContent).not.toContain("Jordan, ");
  });

  it("links the email with mailto", () => {
    view();
    expect(screen.getByRole("link", { name: siteCopy.hero.emailLabel })).toHaveAttribute("href", `mailto:${base.email}`);
  });

  it("shows the real project list in the stage", () => {
    const { container } = view();
    const stage = container.querySelector(".hero__art")!;
    for (const p of content.projects) {
      expect(stage).toHaveTextContent(p.title);
      expect(stage).toHaveTextContent(p.summary);
    }
  });

  it("names the stage once as a picture and keeps its inner window out of the tree", () => {
    const { container } = view();
    const stage = container.querySelector(".hero__art")!;
    expect(stage).toHaveAttribute("role", "img");
    expect(stage).toHaveAttribute("aria-label", `${siteCopy.hero.stageTitle}: ${content.projects.map((p) => p.title).join(", ")}`);
    expect(stage.querySelector(".hero-win")).toHaveAttribute("aria-hidden", "true");
    expect(stage.querySelector(".hero-win")).not.toHaveAttribute("role");
  });

  it("renders no stage when there are no projects", () => {
    const { container } = view({}, []);
    expect(container.querySelector(".hero__art")).toBeNull();
  });
});
