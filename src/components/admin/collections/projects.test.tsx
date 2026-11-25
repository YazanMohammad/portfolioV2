import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Project } from "@shared/index";
import { ApiRequestError } from "@/lib/api";
import { UnsavedProvider } from "@/lib/admin/unsaved";
import { renderWithProviders } from "@/test/render";
import { ListEditor } from "../list/ListEditor";
import { projectsConfig, slugify } from "./projects";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, apiGet: vi.fn(), apiSend: vi.fn() };
});
import { apiGet, apiSend } from "@/lib/api";

const project = (over: Partial<Project> = {}): Project => ({
  id: 1,
  slug: "a",
  title: "A",
  summary: "Summary",
  body: "Body",
  role: null,
  category: "Web",
  technologies: ["TS"],
  liveUrl: null,
  githubUrl: null,
  imageKey: null,
  imageAlt: null,
  featured: false,
  isVisible: true,
  sortOrder: 0,
  ...over,
});

let list: Project[];

function setup() {
  vi.mocked(apiGet).mockImplementation((async (url: string) =>
    url === "/api/admin/summary" ? { toFillIn: [] } : list) as never);
  return renderWithProviders(
    <UnsavedProvider>
      <ListEditor config={projectsConfig} />
    </UnsavedProvider>,
    { path: "/admin/projects" },
  );
}

beforeEach(() => {
  list = [project()];
  vi.mocked(apiGet).mockReset();
  vi.mocked(apiSend).mockReset();
  vi.mocked(apiSend).mockResolvedValue(undefined as never);
});

describe("slugify", () => {
  it("collapses punctuation and spaces", () => expect(slugify("Chat App!  v2")).toBe("chat-app-v2"));
  it("strips accents", () => expect(slugify("Ünï Cödé")).toBe("uni-code"));
  it("returns empty for empty input", () => expect(slugify("")).toBe(""));
  it("caps at 80 without a trailing dash", () => {
    const s = slugify(`${"a".repeat(79)} b`);
    expect(s.length).toBeLessThanOrEqual(80);
    expect(s.endsWith("-")).toBe(false);
  });
});

describe("duplicateInput", () => {
  it("picks the first free slug, hides the copy and drops the image", () => {
    const a = project({ slug: "a", imageKey: `${"a".repeat(32)}.jpg`, imageAlt: "x" });
    const all = [a, project({ id: 2, slug: "a-copy" })];
    const dup = projectsConfig.duplicateInput(a, all, 5);
    expect(dup.slug).toBe("a-copy-2");
    expect(dup.title).toBe("A (copy)");
    expect(dup.isVisible).toBe(false);
    expect(dup.imageKey).toBeNull();
    expect(dup.imageAlt).toBeNull();
    expect(dup.sortOrder).toBe(5);
  });
});

describe("projects form", () => {
  it("typing a title fills the slug until the slug is edited by hand", async () => {
    setup();
    await userEvent.click((await screen.findAllByRole("button", { name: "Add project" }))[0]);
    const title = await screen.findByLabelText(/^Title/);
    const slug = screen.getByLabelText(/^Slug/) as HTMLInputElement;
    await userEvent.type(title, "My App");
    expect(slug.value).toBe("my-app");
    expect(screen.getByText("/projects/my-app")).toBeInTheDocument();
    await userEvent.type(slug, "-x");
    await userEvent.type(title, " Two");
    expect(slug.value).toBe("my-app-x");
  });

  it("Image without alt text shows the schema error under the alt field", async () => {
    list = [project({ imageKey: `${"a".repeat(32)}.jpg`, imageAlt: null })];
    setup();
    await userEvent.click(await screen.findByText("A"));
    const alt = await screen.findByLabelText(/alt text/i);
    await userEvent.type(alt, "x");
    await userEvent.clear(alt);
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Add alt text for the image.")).toBeInTheDocument();
  });

  it("a bad URL shows the schema error under Live URL", async () => {
    setup();
    await userEvent.click(await screen.findByText("A"));
    const live = await screen.findByLabelText(/^Live URL/);
    await userEvent.type(live, "not a url");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(live).toHaveAttribute("aria-invalid", "true"));
    expect(apiSend).not.toHaveBeenCalled();
  });

  it('409 on save shows "That address is already used." under Slug', async () => {
    setup();
    await userEvent.click(await screen.findByText("A"));
    const title = await screen.findByLabelText(/^Title/);
    await userEvent.type(title, "!");
    vi.mocked(apiSend).mockRejectedValueOnce(new ApiRequestError("dup", 409, "conflict"));
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("That address is already used.")).toBeInTheDocument();
  });
});
