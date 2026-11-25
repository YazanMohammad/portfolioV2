import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("timeline and skills page styles", () => {
  for (const file of ["timeline", "skills"]) {
    it(`${file} uses kit tokens rather than new measure, weight or indent literals`, () => {
      const css = readFileSync(`src/styles/${file}.css`, "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
      for (const declaration of css.matchAll(/(?:padding-left|max-width|font-weight)\s*:\s*([^;}]*)/g)) {
        expect(declaration[1].trim()).toMatch(/^(?:0|none|inherit|var\(--[\w-]+\))$/);
      }
    });
  }
});
