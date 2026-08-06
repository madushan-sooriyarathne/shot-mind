import { env } from "@lib/env";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateObject } from "ai";
import { z } from "zod";

export interface VisionResult {
  title: string;
  summary: string;
  tags: string[];
  ocrText: string;
}

const openRouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
});

const schema = z.object({
  title: z.string(),
  summary: z.string(),
  tags: z.array(z.string()),
  ocrText: z.string(),
});

export async function analyzeScreenshot(imageUrl: string): Promise<VisionResult> {
  const prompt =
    "Analyze this screenshot. Provide a clear title, a 2-3 sentence summary, categorical tags (e.g. receipt, code, design, invoice, social media), and extract all legible OCR text.";

  try {
    const { object } = await generateObject({
      model: openRouter("meta-llama/llama-3.2-11b-vision-instruct:free"),
      schema,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image", image: new URL(imageUrl) },
          ],
        },
      ],
    });
    return object;
  } catch (error: unknown) {
    const err = error as { statusCode?: number; message?: string };
    const isRateLimitOrServerError =
      err?.statusCode === 429 ||
      (err?.statusCode !== undefined && err.statusCode >= 500 && err.statusCode < 600) ||
      err?.message?.includes("429") ||
      err?.message?.includes("500") ||
      err?.message?.includes("502");

    if (isRateLimitOrServerError) {
      console.warn("OpenRouter failed, falling back to NVIDIA...");
      return analyzeScreenshotNvidia(imageUrl, prompt);
    }
    throw error;
  }
}

async function analyzeScreenshotNvidia(imageUrl: string, prompt: string): Promise<VisionResult> {
  const response = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${env.NVIDIA_API_KEY}`,
    },
    body: JSON.stringify({
      model: "nvidia/neva-22b",
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ],
      max_tokens: 1024,
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "vision_result",
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              summary: { type: "string" },
              tags: { type: "array", items: { type: "string" } },
              ocrText: { type: "string" },
            },
            required: ["title", "summary", "tags", "ocrText"],
            additionalProperties: false,
          },
        },
      },
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`NVIDIA API Error: ${response.status} - ${text}`);
  }

  const json = await response.json();
  const content = json.choices[0]?.message?.content;
  if (!content) throw new Error("No content returned from NVIDIA");

  return schema.parse(JSON.parse(content));
}
