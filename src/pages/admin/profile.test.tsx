import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Profile } from "@shared/index";
import { ApiRequestError } from "@/lib/api";
import { UnsavedProvider, GuardedLink } from "@/lib/admin/unsaved";
import { renderWithProviders } from "@/test/render";
import AdminProfile from "./profile";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, apiGet: vi.fn(), apiSend: vi.fn() };
});
import { apiGet, apiSend } from "@/lib/api";

const profile = (over: Partial<Profile> = {}): Profile => ({
  name: "Yazan Maayeh",
  headline: "Software engineer",
  intro: "I build things.",
  about: "About me",
  location: null,
  email: "me@example.com",
  githubUrl: null,
  linkedinUrl: null,
  available: false,
  availabilityText: null,
  photoKey: null,
  photoAlt: null,
  cvKey: null,
  updatedAt: "2026-11-25T00:00:00.000Z",
  ...over,
});

let current: Profile;

function setup() {
  vi.mocked(apiGet).mockImplementation((async () => current) as never);
  return renderWithProviders(
    <UnsavedProvider>
      <GuardedLink to="/admin/projects">Projects</GuardedLink>
      <AdminProfile />
    </UnsavedProvider>,
    { path: "/admin/profile" },
  );
}

beforeEach(() => {
  current = profile();
  vi.mocked(apiGet).mockReset();
  vi.mocked(apiSend).mockReset();
});

const preview = () => screen.getByRole("region", { name: /preview/i });

describe("AdminProfile", () => {
  it("preview updates as the name and intro are typed", async () => {
    const user = userEvent.setup();
    setup();
    const name = await screen.findByLabelText(/^Name/);
    await user.clear(name);
    await user.type(name, "Ada Lovelace");
    const intro = screen.getByLabelText(/^Intro/);
    await user.clear(intro);
    await user.type(intro, "Hello there");
    const p = preview();
    expect(p).toHaveTextContent("Ada Lovelace");
    expect(p).toHaveTextContent("Hello there");
    expect(p).toHaveTextContent("Preview, not the real page");
  });

  it("Download CV button in preview appears only when a CV is set", async () => {
    current = profile({ cvKey: `${"a".repeat(32)}.pdf` });
    setup();
    await screen.findByLabelText(/^Name/);
    expect(preview()).toHaveTextContent("Download CV");
    expect(preview()).toHaveTextContent("See my work");
  });

  it("no CV: no Download CV in preview", async () => {
    setup();
    await screen.findByLabelText(/^Name/);
    expect(preview()).not.toHaveTextContent("Download CV");
  });

  it("no photo shows initials, not a broken image", async () => {
    setup();
    await screen.findByLabelText(/^Name/);
    expect(preview()).toHaveTextContent("YM");
    expect(preview().querySelector("img")).toBeNull();
  });

  it("Save sends PUT /api/admin/profile with the full body", async () => {
    const user = userEvent.setup();
    vi.mocked(apiSend).mockResolvedValue(profile({ headline: "Staff engineer" }) as never);
    setup();
    const headline = await screen.findByLabelText(/^Headline/);
    await user.clear(headline);
    await user.type(headline, "Staff engineer");
    await user.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(apiSend).toHaveBeenCalled());
    const [method, url, body] = vi.mocked(apiSend).mock.calls[0] as unknown as [string, string, Record<string, unknown>];
    expect(method).toBe("PUT");
    expect(url).toBe("/api/admin/profile");
    expect(body).toEqual({
      name: "Yazan Maayeh",
      headline: "Staff engineer",
      intro: "I build things.",
      about: "About me",
      location: null,
      email: "me@example.com",
      githubUrl: null,
      linkedinUrl: null,
      available: false,
      availabilityText: null,
      photoKey: null,
      photoAlt: null,
      cvKey: null,
    });
    expect(await screen.findByText("Saved")).toBeInTheDocument();
  });

  it("photo without alt text blocks saving and shows the error under the alt field", async () => {
    const user = userEvent.setup();
    current = profile({ photoKey: `${"b".repeat(32)}.jpg`, photoAlt: "Me" });
    setup();
    const alt = await screen.findByLabelText(/alt text/i);
    await user.clear(alt);
    await user.type(alt, "x");
    await user.clear(alt);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Add alt text for the photo.")).toBeInTheDocument();
    expect(alt).toHaveAttribute("aria-invalid", "true");
    expect(apiSend).not.toHaveBeenCalled();
  });

  it("server fields error shows under the field", async () => {
    const user = userEvent.setup();
    vi.mocked(apiSend).mockRejectedValue(
      new ApiRequestError("Check the form.", 400, "validation", { email: "Use a valid email address." }),
    );
    setup();
    const name = await screen.findByLabelText(/^Name/);
    await user.type(name, "!");
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("Use a valid email address.")).toBeInTheDocument();
    expect(screen.getByLabelText(/^Email/)).toHaveAttribute("aria-invalid", "true");
  });

  it("leaving with unsaved edits asks to discard", async () => {
    const user = userEvent.setup();
    const view = setup();
    const name = await screen.findByLabelText(/^Name/);
    await user.type(name, "!");
    await user.click(screen.getByRole("link", { name: "Projects" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    expect(view.location()).toBe("/admin/profile");
  });
});
