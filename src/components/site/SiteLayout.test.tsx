import { screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicContent } from "@shared/index";
import fallback from "@/content/fallback.json";
import { renderWithClient } from "@/test/utils";
import { siteCopy } from "@/content/copy";

const kit = vi.hoisted(() => ({ setKitEnabled: vi.fn(), refreshKit: vi.fn(async () => {}) }));
vi.mock("@/lib/site/kit", () => kit);

import { SiteLayout } from "./SiteLayout";

const content = fallback as unknown as PublicContent;

describe("SiteLayout", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders skip link, nav, main#top and footer, and drives the kit", () => {
    const { unmount } = renderWithClient(
      <SiteLayout content={content}><p>child</p></SiteLayout>,
    );
    expect(screen.getByRole("link", { name: siteCopy.skipLink })).toHaveAttribute("href", "#top");
    expect(document.querySelector("main#top")).toHaveTextContent("child");
    expect(screen.getByRole("navigation", { name: "Main" })).toBeInTheDocument();
    expect(document.querySelector("footer#contact")).not.toBeNull();
    expect(kit.setKitEnabled).toHaveBeenCalledWith(true);
    expect(kit.refreshKit).toHaveBeenCalled();
    unmount();
    expect(kit.setKitEnabled).toHaveBeenLastCalledWith(false);
  });

  it("lists only the nav sections that have content", () => {
    renderWithClient(
      <SiteLayout content={{ ...content, skills: [], experience: [], education: [] }}><p /></SiteLayout>,
    );
    const nav = screen.getByRole("navigation", { name: "Main" });
    expect(nav).not.toHaveTextContent(siteCopy.nav.skills);
    expect(nav).not.toHaveTextContent(siteCopy.nav.experience);
    expect(nav).toHaveTextContent(siteCopy.nav.work);
  });

  it("renders the contact form slot in the close", () => {
    renderWithClient(
      <SiteLayout content={content} contactForm={<form aria-label="slot" />}><p /></SiteLayout>,
    );
    expect(screen.getByRole("form", { name: "slot" })).toBeInTheDocument();
  });

  it("emits the moment markup only when asked", () => {
    const { container, unmount } = renderWithClient(<SiteLayout content={content}><p /></SiteLayout>);
    const plain = container.querySelector("footer#contact")!;
    expect(plain).not.toHaveAttribute("data-moment");
    expect(plain.getAttribute("style") ?? "").not.toContain("--h");
    expect(plain.querySelector(".mo-la__type, .mo-la__sub")).toBeNull();
    expect(plain.querySelector("h2")).toHaveTextContent(siteCopy.contact.heading);
    unmount();
    const on = renderWithClient(<SiteLayout content={content} moment><p /></SiteLayout>).container.querySelector("footer#contact")!;
    expect(on).toHaveAttribute("data-moment", "letters-assemble");
    expect(on.querySelector("h2.mo-la__type")).not.toBeNull();
    expect(on.querySelector("p.mo-la__sub")).not.toBeNull();
  });
});
