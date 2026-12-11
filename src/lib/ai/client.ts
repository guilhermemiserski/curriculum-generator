import OpenAI from "openai";
import { truncateText } from "@/lib/ai/truncate";

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const DEFAULT_MODEL = "llama-3.3-70b-versatile";
const DEFAULT_MAX_OUTPUT = 4096;

let aiClient: OpenAI | null = null;

export function getAIClient(): OpenAI | null {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey || apiKey === "your-groq-api-key") {
    return null;
  }

  if (!aiClient) {
    aiClient = new OpenAI({
      apiKey,
      baseURL: GROQ_BASE_URL,
    });
  }

  return aiClient;
}

export function isAIEnabled(): boolean {
  return getAIClient() !== null;
}

function parseJSONResponse<T>(content: string): T {
  try {
    return JSON.parse(content) as T;
  } catch {
    const fenced = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (fenced) {
      return JSON.parse(fenced[1].trim()) as T;
    }

    const start = content.indexOf("{");
    const end = content.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(content.slice(start, end + 1)) as T;
    }

    throw new Error("Invalid JSON in AI response");
  }
}

function isTokenLimitError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }

  const message = error.message.toLowerCase();
  return (
    message.includes("413") ||
    message.includes("too large") ||
    message.includes("tokens per minute") ||
    message.includes("tpm") ||
    message.includes("request too large")
  );
}

async function callGroqJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  maxTokens: number,
): Promise<T> {
  const client = getAIClient();
  if (!client) {
    throw new Error("GROQ_API_KEY is not configured");
  }

  const model = process.env.GROQ_MODEL?.trim() || DEFAULT_MODEL;

  const response = await client.chat.completions.create({
    model,
    temperature: 0.2,
    max_tokens: maxTokens,
    response_format: { type: "json_object" },
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
  });

  const content = response.choices[0]?.message?.content;
  if (!content) {
    throw new Error("Empty AI response");
  }

  return parseJSONResponse<T>(content);
}

export async function generateJSON<T>(
  systemPrompt: string,
  userPrompt: string,
  maxTokens = DEFAULT_MAX_OUTPUT,
): Promise<T> {
  const cappedOutput = Math.min(maxTokens, DEFAULT_MAX_OUTPUT);

  try {
    return await callGroqJSON<T>(systemPrompt, userPrompt, cappedOutput);
  } catch (error) {
    if (!isTokenLimitError(error)) {
      throw error;
    }

    const reducedPrompt = truncateText(userPrompt, 5000);
    const reducedOutput = Math.min(cappedOutput, 2048);

    return callGroqJSON<T>(systemPrompt, reducedPrompt, reducedOutput);
  }
}
