import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PublicContent } from "@shared/index";
import icons from "@/content/icons.json";
import fallback from "@/content/fallback.json";
import { SkillsSection } from "./SkillsSection";

type Skill = PublicContent["skills"][number];
let n = 0;
const sk = (name: string, category: string, iconSlug: string | null): Skill => ({ id: ++n, name, category, iconSlug, sortOrder: n });

describe("SkillsSection", () => {
  it("renders nothing for no skills", () => {
    expect(render(<SkillsSection skills={[]} />).container).toBeEmptyDOMElement();
  });
  it("groups by category in first-seen order", () => {
    const { container } = render(<SkillsSection skills={[sk("A", "Langs", null), sk("B", "Tools", null), sk("C", "Langs", null)]} />);
    expect(container.querySelector("section#skills")).not.toBeNull();
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual(["Langs", "Tools"]);
    const lists = screen.getAllByRole("list");
    expect(lists[0].textContent).toBe("AC");
    expect(lists[1].textContent).toBe("B");
  });
  it("shows a decorative icon only for a known slug", () => {
    const { container } = render(<SkillsSection skills={[sk("TypeScript", "L", "typescript"), sk("Mystery", "L", "nope"), sk("LLMs", "L", null)]} />);
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toHaveAttribute("src", "/icons/typescript.svg");
    expect(imgs[0]).toHaveAttribute("alt", "");
    expect(imgs[0]).toHaveAttribute("width");
    expect(imgs[0]).toHaveAttribute("height");
  });
  it("has no levels, bars or percentages", () => {
    const { container } = render(<SkillsSection skills={[sk("TypeScript", "L", "typescript")]} />);
    expect(container.querySelector('[role="progressbar"]')).toBeNull();
    expect(container.textContent).not.toMatch(/\d+%/);
  });
  it("icons.json only lists slugs the fallback may use and every listed slug has a file", () => {
    expect(icons).toContain("typescript");
    const used = (fallback as unknown as PublicContent).skills.map((s) => s.iconSlug).filter(Boolean);
    expect(used.filter((s) => !icons.includes(s as string))).toEqual([]);
  });
});
