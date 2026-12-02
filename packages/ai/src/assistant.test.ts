import type { Guide } from "@paperaid/content";
import { describe, expect, it } from "vitest";
import { askAssistant, buildContext } from "./assistant";

const fixtureGuide: Guide = {
  slug: "test-guide",
  city: "berlin",
  title: { en: "Test Guide", de: "Test-Anleitung" },
  summary: { en: "A guide used only in tests.", de: "Nur fuer Tests." },
  officialSourceUrl: "https://www.berlin.de",
  lastChecked: "2026-01-01",
  cost: { en: "Free", de: "Kostenlos" },
  timeline: { en: "Same day", de: "Am selben Tag" },
  whereToGo: { en: "Local office", de: "Lokales Amt" },
  requiredDocuments: [{ en: "Passport", de: "Reisepass" }],
  steps: [
    {
      id: "step-1",
      title: { en: "Bring your documents", de: "Unterlagen mitbringen" },
      description: {
        en: "Bring the listed documents.",
        de: "Bring die genannten Unterlagen mit.",
      },
    },
  ],
};

describe("buildContext", () => {
  it("includes the key facts a guide offers", () => {
    const context = buildContext([fixtureGuide]);

    expect(context).toContain("Test Guide");
    expect(context).toContain("Free");
    expect(context).toContain("Same day");
    expect(context).toContain("Bring your documents");
    expect(context).toContain("https://www.berlin.de");
  });
});

describe("askAssistant", () => {
  it("skips calling the model when no guide matches", async () => {
    const result = await askAssistant("zzzqqqnonexistentterm");

    expect(result.sources).toEqual([]);
    expect(result.answer).toBe("I don't have a guide that covers this yet.");
  });
});
