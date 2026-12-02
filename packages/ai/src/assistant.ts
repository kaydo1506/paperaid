import { ChatAnthropic } from "@langchain/anthropic";
import { StringOutputParser } from "@langchain/core/output_parsers";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import type { Guide } from "@paperaid/content";
import { searchGuides } from "./retrieval";

const SYSTEM_PROMPT = `You are Paperaid's assistant for German bureaucracy in Berlin.
Answer only using the guide content given to you below. If it doesn't cover the
question, say so plainly instead of guessing. Keep answers short and calm, and
name which guide the answer comes from.`;

const promptTemplate = ChatPromptTemplate.fromMessages([
  ["system", SYSTEM_PROMPT],
  ["human", "Guides:\n{context}\n\nQuestion: {question}"],
]);

export type AssistantAnswer = {
  answer: string;
  sources: Guide[];
};

export function buildContext(guides: Guide[]): string {
  return guides
    .map((guide) => {
      const steps = guide.steps
        .map(
          (step, index) =>
            `${index + 1}. ${step.title.en}: ${step.description.en}`,
        )
        .join("\n");

      return [
        `Guide: ${guide.title.en} (${guide.slug})`,
        `Summary: ${guide.summary.en}`,
        `Cost: ${guide.cost.en}`,
        `Timeline: ${guide.timeline.en}`,
        `Where to go: ${guide.whereToGo.en}`,
        `Steps:\n${steps}`,
        `Official source: ${guide.officialSourceUrl}`,
      ].join("\n");
    })
    .join("\n\n");
}

export async function askAssistant(question: string): Promise<AssistantAnswer> {
  const sources = await searchGuides(question);

  if (sources.length === 0) {
    return {
      answer: "I don't have a guide that covers this yet.",
      sources: [],
    };
  }

  const model = new ChatAnthropic({
    model: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-5-5",
    temperature: 0,
  });

  const chain = promptTemplate.pipe(model).pipe(new StringOutputParser());

  const answer = await chain.invoke({
    context: buildContext(sources),
    question,
  });

  return { answer, sources };
}
