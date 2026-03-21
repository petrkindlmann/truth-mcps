import { z } from "zod";
import { llmVision } from "./llm.js";
import { cleanJsonResponse, validateUrlForFetch } from "./utils.js";
import type { Screenshot } from "./types.js";

const VisualComparisonSchema = z.object({
  staleness: z.enum(["current", "likely-stale", "definitely-stale"]),
  confidence: z.number().min(0).max(1),
  explanation: z.string(),
});

export async function compareVisual(
  marketingImage: string | Buffer,
  currentProductScreenshot: Buffer,
  options?: { productArea?: string },
): Promise<{
  staleness: Screenshot["staleness"];
  confidence: number;
  explanation: string;
}> {
  const images: Buffer[] = [];

  if (typeof marketingImage === "string") {
    validateUrlForFetch(marketingImage);

    const response = await fetch(marketingImage, {
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) {
      throw new Error(
        `Failed to fetch marketing image: ${response.status} ${response.statusText}`,
      );
    }
    const contentLength = response.headers.get("content-length");
    if (contentLength && parseInt(contentLength, 10) > 10_000_000) {
      throw new Error(`Image too large: ${contentLength} bytes (max 10MB)`);
    }
    const arrayBuffer = await response.arrayBuffer();
    // Enforce size limit even when Content-Length header was missing/wrong
    if (arrayBuffer.byteLength > 10_000_000) {
      throw new Error(`Image too large: ${arrayBuffer.byteLength} bytes (max 10MB)`);
    }
    images.push(Buffer.from(arrayBuffer));
  } else {
    images.push(marketingImage);
  }

  images.push(currentProductScreenshot);

  const productAreaHint = options?.productArea
    ? `\n\nNote: This screenshot is expected to show the "${options.productArea}" area of the product. Focus your comparison on that specific part of the UI.`
    : "";

  const prompt = `You are comparing two screenshots of a software product.

Image 1: A screenshot used on a marketing page (may be older).
Image 2: A current screenshot of the live product.

Does the marketing image (Image 1) still accurately represent the current product UI (Image 2)?

Check for:
- Navigation changes (menu items added/removed/renamed)
- Color scheme or branding changes
- Feature additions or removals visible in the UI
- Layout changes (sidebar, header, content area)
- Button or control changes

Ignore:
- Minor spacing or padding differences
- Different data/content in the screenshots
- Different window sizes${productAreaHint}

Respond with valid JSON only:
{
  "staleness": "current" | "likely-stale" | "definitely-stale",
  "confidence": 0.0 to 1.0,
  "explanation": "description of what changed or why it's still current"
}`;

  const response = await llmVision(prompt, images);
  const parsed = VisualComparisonSchema.parse(
    JSON.parse(cleanJsonResponse(response)),
  );

  return {
    staleness: parsed.staleness,
    confidence: parsed.confidence,
    explanation: parsed.explanation,
  };
}
