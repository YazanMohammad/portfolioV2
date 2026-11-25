import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicContent } from "@shared/index";
import fallback from "@/content/fallback.json";
import { apiGet } from "@/lib/api";
import { siteCopy } from "@/content/copy";
import { makeApiError, renderWithClient } from "@/test/utils";
import Home from "./Home";

vi.mock("@/lib/api", async (original) => ({ ...await original<typeof import("@/lib/api")>(), apiGet: vi.fn() }));
vi.mock("@/lib/site/kit", () => ({ setKitEnabled: vi.fn(), refreshKit: vi.fn() }));
const content = fallback as unknown as PublicContent;
const resolve = (over: Partial<PublicContent> = {}, profile: Partial<PublicContent["profile"]> = {}) =>
  vi.mocked(apiGet).mockResolvedValue({ ...content, ...over, profile: { ...content.profile, ...profile } });
const h2s = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const navText = () => screen.getByRole("navigation", { name: "Main" }).textContent ?? "";

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("Home", () => {
  it("renders the section headings in page order", async () => {
    resolve();
    renderWithClient(<Home />);
    await waitFor(() => expect(vi.mocked(apiGet)).toHaveBeenCalled());
    const c = siteCopy;
    expect(h2s()).toEqual([c.work.heading, c.timeline.heading, c.skills.heading, c.about.heading, c.contact.heading]);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(c.hero.heading);
  });

  it("falls back to the snapshot when the API fails with 500", async () => {
    vi.mocked(apiGet).mockRejectedValue(makeApiError({ status: 500 }));
    renderWithClient(<Home />);
    await waitFor(() => expect(vi.mocked(apiGet)).toHaveBeenCalled());
    expect(screen.getByText(content.profile.intro)).toBeInTheDocument();
    expect(document.querySelector(".hero__kicker")).toHaveTextContent(content.profile.name);
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
  });

  it("drops work, skills and about headings and nav links when empty", async () => {
    resolve({ projects: [], skills: [] }, { about: "" });
    renderWithClient(<Home />);
    await waitFor(() => expect(navText()).not.toContain(siteCopy.nav.work));
    const c = siteCopy;
    expect(h2s()).not.toContain(c.work.heading);
    expect(h2s()).not.toContain(c.skills.heading);
    expect(h2s()).not.toContain(c.about.heading);
    const nav = within(screen.getByRole("navigation", { name: "Main" }));
    for (const label of [c.nav.work, c.nav.skills, c.nav.about]) expect(nav.queryByRole("link", { name: label })).toBeNull();
  });

  it("shows the CV link and the photo when set", async () => {
    resolve({}, { cvUrl: "/cv", photoUrl: "/api/files/p" });
    const { container } = renderWithClient(<Home />);
    expect(await screen.findByRole("link", { name: "Download CV" })).toHaveAttribute("href", "/cv");
    expect(container.querySelector('img[src="/api/files/p"]')).not.toBeNull();
  });

  it("sets the document title", async () => {
    resolve();
    renderWithClient(<Home />);
    await waitFor(() => expect(document.title).toBe("Yazan Mohammad: AI Engineer"));
  });

  it("marks the close h2 as the dealt moment statement", async () => {
    resolve();
    const { container } = renderWithClient(<Home />);
    const host = container.querySelector('[data-moment="letters-assemble"]')!;
    expect(host).not.toBeNull();
    expect(within(host as HTMLElement).getByRole("heading", { level: 2 })).toHaveTextContent("Write to me");
  });

  it("reduced motion leaves the statement readable", async () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query.includes("prefers-reduced-motion: reduce"), media: query, onchange: null,
      addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
    }));
    resolve();
    renderWithClient(<Home />);
    const h = await screen.findByRole("heading", { level: 2, name: "Write to me" });
    expect(h.querySelector("span")).toBeNull();
    expect(h).toBeVisible();
    expect(document.querySelector(".is-live")).toBeNull();
  });
});
