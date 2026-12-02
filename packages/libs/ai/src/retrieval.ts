import { create, insert, search } from "@orama/orama";
import { loadGuides, type Guide } from "@paperaid/content";

const guideSchema = {
  slug: "string",
  title: "string",
  summary: "string",
  content: "string",
} as const;

type GuideIndex = {
  db: ReturnType<typeof create<typeof guideSchema>>;
  guidesBySlug: Map<string, Guide>;
};

function toSearchableText(guide: Guide): string {
  const steps = guide.steps
    .map((step) => `${step.title.en} ${step.description.en}`)
    .join(" ");

  return [
    guide.summary.en,
    guide.whereToGo.en,
    guide.timeline.en,
    guide.cost.en,
    guide.requiredDocuments.map((doc) => doc.en).join(" "),
    steps,
  ].join(" ");
}

async function buildIndex(guides: Guide[]): Promise<GuideIndex> {
  const db = create({ schema: guideSchema });

  for (const guide of guides) {
    await insert(db, {
      slug: guide.slug,
      title: guide.title.en,
      summary: guide.summary.en,
      content: toSearchableText(guide),
    });
  }

  return {
    db,
    guidesBySlug: new Map(guides.map((guide) => [guide.slug, guide])),
  };
}

let indexPromise: Promise<GuideIndex> | undefined;

function getIndex(): Promise<GuideIndex> {
  indexPromise ??= buildIndex(loadGuides());
  return indexPromise;
}

/** Resets the cached index. Guide content only changes between process runs, so tests are the only real caller. */
export function resetGuideIndex(): void {
  indexPromise = undefined;
}

export async function searchGuides(query: string, limit = 3): Promise<Guide[]> {
  const { db, guidesBySlug } = await getIndex();

  const results = await search(db, {
    term: query,
    properties: ["title", "summary", "content"],
    limit,
  });

  return results.hits
    .map((hit) => guidesBySlug.get(hit.document.slug))
    .filter((guide): guide is Guide => guide !== undefined);
}
