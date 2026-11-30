import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
let client: Groq | undefined;

function getClient(): Groq {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) throw new Error("The AI service is not configured. Add GROQ_API_KEY to the server environment.");
  client ??= new Groq({ apiKey });
  return client;
}

export async function groqChat(messages: ChatCompletionMessageParam[]): Promise<Record<string, unknown>> {
  const response = await getClient().chat.completions.create({
    model,
    messages,
    temperature: 0.2,
    max_tokens: 4_000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content;

if (!content) {
  throw new Error("Groq returned an empty response.");
}

console.log("Groq Raw Response:", content);

try {
  // Remove Markdown code fences if present
  const cleanedContent = content
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const parsed = JSON.parse(cleanedContent);

  return parsed as Record<string, unknown>;
} catch (error) {
  console.error("JSON Parsing Failed:", error);
  console.error("Invalid AI Response:", content);

  throw new Error("The AI service returned an invalid response.");
}
}
