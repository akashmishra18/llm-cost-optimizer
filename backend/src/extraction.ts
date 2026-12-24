import { z } from "zod";
export const extractedWorkload = z
  .object({
    provider: z
      .enum([
        "OpenAI",
        "Anthropic",
        "Google Gemini",
        "Mistral",
        "DeepSeek",
        "Hosted open-weight",
      ])
      .nullable(),
    model: z.string().max(200).nullable(),
    requests: z
      .number()
      .finite()
      .int()
      .nonnegative()
      .max(10000000000)
      .nullable(),
    input: z.number().int().min(0).max(100000).nullable(),
    output: z.number().int().min(0).max(100000).nullable(),
  })
  .strict();
export async function extractWorkload(description: string, key: string) {
  const model = process.env.GEMINI_MODEL || "gemini-4-neon";
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      signal: AbortSignal.timeout(20000),
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Extract workload data from this text. Return JSON with provider (one of OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Hosted open-weight), model, requests (per month), input (tokens per request), output (tokens per request). Use null for missing values; do not guess. Text: ${description}`,
              },
            ],
          },
        ],
        generationConfig: {
          responseMimeType: "application/json",
          maxOutputTokens: 2048,
          responseSchema: {
            type: "OBJECT",
            required: ["provider", "model", "requests", "input", "output"],
            properties: {
              provider: { type: "STRING", nullable: true },
              model: { type: "STRING", nullable: true },
              requests: { type: "INTEGER", nullable: true },
              input: { type: "INTEGER", nullable: true },
              output: { type: "INTEGER", nullable: true },
            },
          },
        },
      }),
    },
  );
  if (!response.ok) throw new Error("Gemini request failed");
  const data = (await response.json()) as {
    candidates?: { content?: { parts?: { text?: string }[] } }[];
  };
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error("Gemini returned no content");
  return extractedWorkload.parse(JSON.parse(text));
}
