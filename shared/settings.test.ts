import { expect, it } from "vitest";
import { SettingsInput, mergeSettings, themeDefaults, contrastPairs } from "./settings";
import { siteCopy } from "../src/content/copy";
it("merges missing, partial and empty overrides while ignoring unknown stored keys", () => {
 expect(mergeSettings()).toEqual({copy: siteCopy, theme: themeDefaults});
 const value = mergeSettings({copy:{work:{heading:" New ",viewCode:""},unknown:"ignored"},theme:{accent:"url(x)",unknown:true}});
 expect(value.copy.work.heading).toBe("New"); expect(value.copy.work.viewCode).toBe(siteCopy.work.viewCode);
 expect(value.theme).toEqual(themeDefaults); expect(value.copy).not.toHaveProperty("unknown");
});
it.each(["#fff", "red", "url(x)", "#ffffff;", "#12345g"])("rejects unsafe colour %s", accent => {
 expect(SettingsInput.safeParse({theme:{accent}}).success).toBe(false);
});
it("normalises hex and trims copy", () => {
 expect(SettingsInput.parse({theme:{accent:"#D4FF3A"},copy:{work:{heading:" New "}}})).toEqual({theme:{accent:"#d4ff3a"},copy:{work:{heading:"New"}}});
});
it("rejects unknown copy keys and oversized leaves", () => {
 expect(SettingsInput.safeParse({copy:{work:{unknown:"x"}}}).success).toBe(false);
 expect(SettingsInput.safeParse({copy:{work:{heading:"x".repeat(301)}}}).success).toBe(false);
});
it.each([{text:"#0c0c0c"},{muted:"#111111"},{surface:"#eaeaea"},{onAccent:"#d4ff3a"}])("rejects failing contrast %j", theme => {
 expect(SettingsInput.safeParse({theme}).success).toBe(false);
});
it("default palette passes every required contrast pair", () => {
 expect(contrastPairs(themeDefaults).every(pair => pair.ratio >= 4.5)).toBe(true);
});
