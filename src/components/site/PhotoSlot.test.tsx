import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { PublicContent } from "@shared/index";
import fallback from "@/content/fallback.json";
import { PhotoSlot } from "./PhotoSlot";

const base = (fallback as unknown as PublicContent).profile;

describe("PhotoSlot", () => {
  it("renders the monogram tile without a photo", () => {
    const { container } = render(<PhotoSlot profile={{ ...base, photoUrl: null, photoAlt: null }} size="hero" />);
    const tile = screen.getByRole("img", { name: "Yazan Mohammad" });
    expect(tile).toHaveTextContent("YM");
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("figcaption")).toBeNull();
  });

  it("renders the real photo with its alt and no monogram", () => {
    const { container } = render(
      <PhotoSlot profile={{ ...base, photoUrl: "/api/files/x", photoAlt: "Yazan at a desk" }} size="about" />,
    );
    const imgs = container.querySelectorAll("img");
    expect(imgs).toHaveLength(1);
    expect(imgs[0]).toHaveAttribute("src", "/api/files/x");
    expect(imgs[0]).toHaveAttribute("alt", "Yazan at a desk");
    expect(screen.queryByText("YM")).toBeNull();
  });
});
