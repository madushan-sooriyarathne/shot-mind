import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { env } from "@lib/env";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";
import { generateText, Output } from "ai";
import { z } from "zod";

export interface VisionResult {
  title: string;
  summary: string;
  tags: string[];
  ocrText: string;
  provider: string;
  model: string;
}

const openRouter = createOpenRouter({
  apiKey: env.OPENROUTER_API_KEY,
});

const nvidia = createOpenAICompatible({
  name: "nvidia",
  baseURL: "https://integrate.api.nvidia.com/v1",
  apiKey: env.NVIDIA_API_KEY,
});

const NVIDIA_MODEL = "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning";
const OPENROUTER_MODEL = "openrouter/free";

const schema = z.object({
  title: z.string(),
  summary: z.string(),
  tags: z.array(z.string()),
  ocrText: z.union([z.string(), z.array(z.string())]),
});

function normalizeOcrText(ocrText: string | string[]): string {
  return Array.isArray(ocrText) ? ocrText.join("\n") : ocrText;
}

export async function analyzeScreenshot(imageUrl: string): Promise<VisionResult> {
  const prompt =
    "Analyze this screenshot. Provide a clear title(field: title), a 2-3 sentence summary(field: summery), categorical tags(field:tags) (e.g. receipt, code, design, invoice, social media), and extract all legible OCR text(field: ocrText).";

  try {
    const { output } = await generateText({
      model: nvidia(NVIDIA_MODEL),
      output: Output.object({ schema }),
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image", image: imageUrl },
          ],
        },
      ],
    });
    return {
      ...output,
      ocrText: normalizeOcrText(output.ocrText),
      provider: "nvidia",
      model: NVIDIA_MODEL,
    };
  } catch (primaryError: unknown) {
    console.warn("NVIDIA vision analysis failed, falling back to OpenRouter...", primaryError);
    try {
      const { output } = await generateText({
        model: openRouter(OPENROUTER_MODEL),
        output: Output.object({ schema }),
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              { type: "image", image: imageUrl },
            ],
          },
        ],
      });
      return {
        ...output,
        ocrText: normalizeOcrText(output.ocrText),
        provider: "openrouter",
        model: OPENROUTER_MODEL,
      };
    } catch (fallbackError: unknown) {
      console.error("OpenRouter fallback vision analysis also failed:", fallbackError);
      throw fallbackError;
    }
  }
}
