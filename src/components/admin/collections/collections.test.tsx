import { describe, it, expect, vi, beforeEach } from "vitest";
import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Education, Experience, Skill } from "@shared/index";
import { ApiRequestError } from "@/lib/api";
import { UnsavedProvider } from "@/lib/admin/unsaved";
import { renderWithProviders } from "@/test/render";
import { ListEditor } from "../list/ListEditor";
import type { CollectionConfig, Row } from "../list/types";
import { experienceConfig, experienceSubtitle } from "./experience";
import { educationConfig } from "./education";
import { skillsConfig } from "./skills";
import { formatYearMonth } from "./format";

vi.mock("@/lib/api", async () => {
  const actual = await vi.importActual<typeof import("@/lib/api")>("@/lib/api");
  return { ...actual, apiGet: vi.fn(), apiSend: vi.fn() };
});
import { apiGet, apiSend } from "@/lib/api";

const exp = (over: Partial<Experience> = {}): Experience => ({
  id: 1, position: "Dev", company: "Acme", location: null, startDate: "2022-03", endDate: "2023-05",
  current: false, bullets: ["a", "b", "c"], isVisible: true, sortOrder: 0, ...over,
});
const edu = (over: Partial<Education> = {}): Education => ({
  id: 1, degree: "BSc", school: "Uni", location: null, startDate: null, endDate: null,
  description: null, isVisible: true, sortOrder: 0, ...over,
});
const skill = (over: Partial<Skill> = {}): Skill => ({
  id: 1, name: "Python", category: "Languages", iconSlug: null, isVisible: true, sortOrder: 0, ...over,
});

let list: Row[];
function setup<T extends Row, I>(config: CollectionConfig<T, I>) {
  vi.mocked(apiGet).mockImplementation((async (url: string) =>
    url === "/api/admin/summary" ? { toFillIn: [] } : list) as never);
  return renderWithProviders(
    <UnsavedProvider>
      <ListEditor config={config} />
    </UnsavedProvider>,
    { path: `/admin/${config.collection}` },
  );
}

beforeEach(() => {
  vi.mocked(apiGet).mockReset();
  vi.mocked(apiSend).mockReset();
  vi.mocked(apiSend).mockResolvedValue(undefined as never);
});

describe("formatYearMonth", () => {
  it("formats and handles null", () => {
    expect(formatYearMonth("2024-09")).toBe("Sep 2024");
    expect(formatYearMonth(null)).toBe("");
  });
});

describe("experience subtitle", () => {
  it("joins company and dates", () => {
    expect(experienceSubtitle(exp())).toBe("Acme · Mar 2022 – May 2023");
    expect(experienceSubtitle(exp({ current: true, endDate: null }))).toBe("Acme · Mar 2022 – Present");
  });
  it("with null company and null dates is just blank", () => {
    const s = experienceSubtitle(exp({ company: null, startDate: null, endDate: null }));
    expect(s).toBeNull();
    expect(experienceSubtitle(exp({ company: null }))).toBe("Mar 2022 – May 2023");
    expect(experienceSubtitle(exp({ startDate: null, endDate: "2023-05" }))).toBe("Acme · May 2023");
    expect(experienceSubtitle(exp({ startDate: "2022-03", endDate: null }))).toBe("Acme · Mar 2022");
  });
});

describe("experience form", () => {
  it("turning on current clears endDate and disables the End selects; off re-enables", async () => {
    list = [exp()];
    setup(experienceConfig);
    await userEvent.click(await screen.findByText("Dev"));
    const month = (await screen.findByLabelText("End month")) as HTMLSelectElement;
    const year = screen.getByLabelText("End year") as HTMLSelectElement;
    expect(year.value).toBe("2023");
    const sw = screen.getByRole("switch", { name: "I work here now" });
    await userEvent.click(sw);
    expect(month).toBeDisabled();
    expect(year).toBeDisabled();
    expect(month.value).toBe("");
    expect(year.value).toBe("");
    await userEvent.click(sw);
    expect(month).toBeEnabled();
    expect(year).toBeEnabled();
    expect(year.value).toBe("");
  });

  it("end before start shows the schema's error under End", async () => {
    list = [exp()];
    setup(experienceConfig);
    await userEvent.click(await screen.findByText("Dev"));
    await userEvent.selectOptions(await screen.findByLabelText("End year"), "2020");
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    expect(await screen.findByText("End date must not precede start date.")).toBeInTheDocument();
    expect(apiSend).not.toHaveBeenCalled();
  });

  it("server error at bullets.2 appears under the third bullet", async () => {
    list = [exp()];
    setup(experienceConfig);
    await userEvent.click(await screen.findByText("Dev"));
    const position = await screen.findByLabelText(/^Position/);
    await userEvent.type(position, "!");
    vi.mocked(apiSend).mockRejectedValueOnce(
      new ApiRequestError("bad", 400, "validation", { "bullets.2": "Too long." }),
    );
    await userEvent.click(screen.getByRole("button", { name: "Save" }));
    const third = await screen.findByLabelText("Bullets 3");
    await waitFor(() => expect(third).toHaveAttribute("aria-invalid", "true"));
    expect(screen.getByText("Too long.")).toBeInTheDocument();
  });
});

describe("skills form", () => {
  it("category datalist offers existing categories", async () => {
    list = [
      skill({ id: 1, category: "Tools" }),
      skill({ id: 2, name: "Go", category: "Languages", sortOrder: 1 }),
      skill({ id: 3, name: "Rust", category: "Languages", sortOrder: 2 }),
    ];
    setup(skillsConfig);
    await userEvent.click(await screen.findByText("Python"));
    const input = await screen.findByLabelText(/^Category/);
    const listId = input.getAttribute("list");
    expect(listId).toBeTruthy();
    const dl = document.getElementById(listId!)!;
    expect(dl.tagName).toBe("DATALIST");
    expect([...dl.querySelectorAll("option")].map((o) => o.getAttribute("value"))).toEqual(["Languages", "Tools"]);
    expect(within(document.body).getByText("Name of a tool icon, for example python")).toBeInTheDocument();
  });
  it("row subtitle shows the category", () => {
    expect(skillsConfig.rowSubtitle(skill())).toBe("Languages");
  });
});

describe("duplicateInput", () => {
  it("is hidden and renamed for each type", () => {
    const e = experienceConfig.duplicateInput(exp(), [], 4);
    expect(e).toMatchObject({ position: "Dev (copy)", isVisible: false, sortOrder: 4 });
    const d = educationConfig.duplicateInput(edu(), [], 4);
    expect(d).toMatchObject({ degree: "BSc (copy)", isVisible: false, sortOrder: 4 });
    const s = skillsConfig.duplicateInput(skill(), [], 4);
    expect(s).toMatchObject({ name: "Python (copy)", isVisible: false, sortOrder: 4 });
    expect("id" in e || "id" in d || "id" in s).toBe(false);
  });
});

describe("knownFields", () => {
  it("lists every bullet path", () => {
    for (let i = 0; i < 10; i++) expect(experienceConfig.knownFields).toContain(`bullets.${i}`);
    expect(experienceConfig.knownFields).toContain("bullets");
  });
});
