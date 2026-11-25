import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PublicContent } from "@shared/index";
import { TimelineSection } from "./TimelineSection";

type Exp = PublicContent["experience"][number];
type Edu = PublicContent["education"][number];
const exp = (o: Partial<Exp> = {}): Exp => ({ id: 1, position: "AI Engineer", company: null, location: null, startDate: null, endDate: null, current: true, bullets: [], sortOrder: 1, ...o });
const edu = (o: Partial<Edu> = {}): Edu => ({ id: 1, degree: "B.S. Computer Science", school: "Zarqa University", location: null, startDate: null, endDate: null, description: null, sortOrder: 1, ...o });

describe("TimelineSection", () => {
  it("shows a role with unknown company and dates as just the position", () => {
    const { container } = render(<TimelineSection experience={[exp()]} education={[]} />);
    expect(screen.getByText("AI Engineer")).toBeInTheDocument();
    const t = container.textContent ?? "";
    expect(t).not.toMatch(/ at /);
    expect(t).not.toMatch(/[–—-]/);
    expect(t).not.toMatch(/null|undefined|Since|Until/);
  });
  it("shows company, range and bullets", () => {
    render(<TimelineSection experience={[exp({ position: "Intern", company: "Xocialive", startDate: "2024-09", endDate: "2025-01", current: false, bullets: ["One", "Two"] })]} education={[]} />);
    expect(screen.getByText("Xocialive")).toBeInTheDocument();
    expect(screen.getByText("Sep 2024 – Jan 2025")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem").map((l) => l.textContent)).toEqual(expect.arrayContaining(["One", "Two"]));
  });
  it("keeps API order", () => {
    render(<TimelineSection experience={[exp({ id: 1, position: "First" }), exp({ id: 2, position: "Second" })]} education={[]} />);
    const text = document.body.textContent ?? "";
    expect(text.indexOf("First")).toBeLessThan(text.indexOf("Second"));
  });
  it("education without description and location shows degree and school only", () => {
    const { container } = render(<TimelineSection experience={[]} education={[edu()]} />);
    expect(container.textContent).toContain("B.S. Computer Science");
    expect(container.textContent).toContain("Zarqa University");
    expect(container.textContent).not.toMatch(/null|undefined/);
  });
  it("renders nothing when empty; heading and group with only education", () => {
    const empty = render(<TimelineSection experience={[]} education={[]} />);
    expect(empty.container).toBeEmptyDOMElement();
    empty.unmount();
    const { container } = render(<TimelineSection experience={[]} education={[edu()]} />);
    expect(screen.getByRole("heading", { level: 2, name: "Experience and education" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Education" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Experience" })).toBeNull();
    expect(container.querySelector("section#experience")).not.toBeNull();
  });
});
