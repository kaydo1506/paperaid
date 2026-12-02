import { beforeEach, describe, expect, it } from "vitest";
import { resetGuideIndex, searchGuides } from "./retrieval";

describe("searchGuides", () => {
  beforeEach(() => {
    resetGuideIndex();
  });

  it("finds the Anmeldung guide for a relevant query", async () => {
    const results = await searchGuides("register my address in Berlin");

    expect(results.length).toBeGreaterThan(0);
    expect(results.some((guide) => guide.slug === "berlin-anmeldung")).toBe(
      true,
    );
  });

  it("returns no results for a query with no matching terms", async () => {
    const results = await searchGuides("zzzqqqnonexistentterm");

    expect(results).toEqual([]);
  });
});
