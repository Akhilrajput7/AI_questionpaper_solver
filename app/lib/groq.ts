import Groq from "groq-sdk";
import type { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

const model = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
let client: Groq | undefined;

export class GroqResponseTooLargeError extends Error {
  constructor() {
    super("The AI response was too large to complete. Please process fewer questions at a time.");
    this.name = "GroqResponseTooLargeError";
  }
}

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
    max_tokens: 6_000,
    response_format: { type: "json_object" },
  });

  const choice = response.choices[0];
  if (choice?.finish_reason === "length") {
    throw new GroqResponseTooLargeError();
  }
  const content = choice?.message?.content;
  if (!content) throw new Error("Groq returned an empty response.");

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("The AI service returned invalid JSON. Please retry.");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("The AI service returned an invalid response.");
  }
  return parsed as Record<string, unknown>;
}
