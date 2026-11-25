import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicContent } from "@shared/index";
import fallback from "@/content/fallback.json";
import { apiGet } from "@/lib/api";
import { siteCopy } from "@/content/copy";
import { useSiteContent } from "@/lib/site/use-content";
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

  it("shows the API content once it arrives", async () => {
    resolve({}, { intro: "Intro that only the API sends." });
    renderWithClient(<Home />);
    expect(await screen.findByText("Intro that only the API sends.")).toBeInTheDocument();
    expect(screen.queryByText(content.profile.intro)).toBeNull();
  });

  it("falls back to the snapshot after the API fails with 500", async () => {
    vi.mocked(apiGet).mockRejectedValue(makeApiError({ status: 500 }));
    const { client } = renderWithClient(<Home />);
    await waitFor(() => expect(client.getQueryState(["content"])?.status).toBe("error"), { timeout: 4000 });
    expect(vi.mocked(apiGet).mock.calls.length).toBeGreaterThan(1); // retried, then gave up
    expect(screen.getByText(content.profile.intro)).toBeInTheDocument();
    expect(document.querySelector(".hero__kicker")).toHaveTextContent(content.profile.name);
    expect(screen.queryByRole("link", { name: "Download CV" })).toBeNull();
  });

  it("reports source fallback after a 500 and api after success", async () => {
    vi.mocked(apiGet).mockRejectedValue(makeApiError({ status: 500 }));
    const seen: string[] = [];
    function Probe() { const { source, isPending } = useSiteContent(); if (!isPending) seen.push(source); return null; }
    renderWithClient(<Probe />);
    await waitFor(() => expect(seen.length).toBeGreaterThan(0), { timeout: 4000 });
    expect(seen.at(-1)).toBe("fallback");
    seen.length = 0;
    vi.mocked(apiGet).mockReset();
    resolve();
    renderWithClient(<Probe />);
    await waitFor(() => expect(seen.at(-1)).toBe("api"));
  });

  it("hides the primary hero button when there are no projects", async () => {
    resolve({ projects: [] });
    renderWithClient(<Home />);
    await waitFor(() => expect(navText()).not.toContain(siteCopy.nav.work));
    expect(screen.queryByRole("link", { name: new RegExp(siteCopy.hero.primary) })).toBeNull();
    expect(document.querySelector('a[href="#work"]')).toBeNull();
  });

  it("keeps the primary hero button when there are projects", async () => {
    resolve();
    renderWithClient(<Home />);
    expect(await screen.findByRole("link", { name: new RegExp(siteCopy.hero.primary) })).toHaveAttribute("href", "#work");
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

  it("marks the close as the dealt moment, with the demo's markup", async () => {
    resolve();
    const { container } = renderWithClient(<Home />);
    const host = container.querySelector('[data-moment="letters-assemble"]') as HTMLElement;
    expect(host).not.toBeNull();
    expect(host.id).toBe("contact");
    expect(host.style.getPropertyValue("--h")).toBe("2");
    expect(host.querySelectorAll("[data-moment]").length).toBe(0);
    expect(container.querySelectorAll("[data-moment]").length).toBe(1);
    const h2 = host.querySelector("h2.mo-la__type")!;
    expect(h2).toHaveTextContent("Write to me");
    expect(host.querySelector("p.mo-la__sub")).toHaveTextContent("I'm open to full-time roles and freelance projects.");
    expect(siteCopy.contact.lead).toBe("I'm open to full-time roles and freelance projects.");
  });

  // The kit's real moment code (public/assets/moments) runs here in jsdom, with matchMedia stubbed.
  const stubMedia = (reduce: boolean) => vi.stubGlobal("matchMedia", (query: string) => ({
    matches: reduce && query.includes("prefers-reduced-motion: reduce"), media: query, onchange: null,
    addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false,
  }));
  const loadKit = async () => {
    vi.resetModules();
    // @ts-expect-error plain kit JS, no declarations
    const lib = await import(/* @vite-ignore */ "../../../public/assets/moments/lib.js");
    // @ts-expect-error plain kit JS, no declarations
    const mod = await import(/* @vite-ignore */ "../../../public/assets/moments/letters-assemble/moment.js");
    return { lib, mount: mod.default as (root: Element, opts: object, lib: unknown) => unknown };
  };

  it("real moment code under reduced motion leaves the h2 unsplit and visible", async () => {
    stubMedia(true);
    resolve();
    const { container } = renderWithClient(<Home />);
    const host = container.querySelector('[data-moment="letters-assemble"]') as HTMLElement;
    const { lib, mount } = await loadKit();
    expect(lib.reduced()).toBe(true);
    mount(host, {}, lib);
    const h2 = host.querySelector("h2")!;
    expect(h2.querySelector("span")).toBeNull();
    expect(h2.textContent).toBe("Write to me");
    expect(h2.hasAttribute("aria-label")).toBe(false);
    expect(host).toHaveClass("is-done");
    expect(host).not.toHaveClass("is-live");
    expect(h2).toBeVisible();
  });

  it("real moment code without reduced motion splits the h2 and keeps it readable to screen readers", async () => {
    stubMedia(false);
    vi.stubGlobal("IntersectionObserver", class { observe() {} unobserve() {} disconnect() {} });
    resolve();
    const { container } = renderWithClient(<Home />);
    const host = container.querySelector('[data-moment="letters-assemble"]') as HTMLElement;
    const { lib, mount } = await loadKit();
    expect(lib.reduced()).toBe(false);
    mount(host, {}, lib);
    const h2 = host.querySelector("h2")!;
    expect(h2.querySelectorAll("span").length).toBeGreaterThan(0);
    expect(h2.getAttribute("aria-label")).toBe("Write to me");
    // lib.split hides each word wrapper (.mo-w) and the letters live inside them
    const words = h2.querySelectorAll(".mo-w");
    expect(words.length).toBe(3);
    words.forEach((w) => expect(w).toHaveAttribute("aria-hidden", "true"));
    expect(h2.querySelectorAll("span:not(.mo-w):not(.mo-w *)").length).toBe(0);
    expect(screen.getByRole("heading", { level: 2, name: "Write to me" })).toBe(h2);
  });
});
