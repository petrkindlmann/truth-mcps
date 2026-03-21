import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  crawlSurface,
  captureScreenshot,
  compareVisual,
  llmVision,
  validateUrlForFetch,
  cleanJsonResponse,
  type Screenshot,
  type StaleAssessment,
} from "@truth-mcps/core";

// ── Schemas ──────────────────────────────────────────────────────────

const ClassifyImageSchema = z.object({
  classifications: z.array(
    z.object({
      url: z.string(),
      isProductScreenshot: z.boolean(),
      reason: z.string(),
    }),
  ),
});

// ── Helpers ──────────────────────────────────────────────────────────

interface DiscoveredImage {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/**
 * Extract an HTML attribute value from an <img> tag string.
 */
function getAttr(tag: string, attr: string): string {
  const regex = new RegExp(`${attr}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, "i");
  const match = tag.match(regex);
  return match?.[1] ?? match?.[2] ?? match?.[3] ?? "";
}

/**
 * Resolve a potentially-relative image URL against a base page URL.
 */
function resolveUrl(src: string, pageUrl: string): string {
  try {
    return new URL(src, pageUrl).href;
  } catch {
    return src;
  }
}

/**
 * Parse the first URL from a srcset attribute value.
 * srcset format: "url 1x, url 2x" or "url 300w, url 600w"
 */
function firstUrlFromSrcset(srcset: string, pageUrl: string): string | null {
  const first = srcset.split(",")[0]?.trim();
  if (!first) return null;
  // The URL is everything before the optional descriptor (e.g. "1x", "300w")
  const url = first.split(/\s+/)[0];
  if (!url) return null;
  return resolveUrl(url, pageUrl);
}

/**
 * Check whether a resolved URL should be skipped (data URI, SVG).
 */
function shouldSkipUrl(src: string): boolean {
  if (src.startsWith("data:")) return true;
  if (src.endsWith(".svg") || src.includes(".svg?") || src.includes(".svg#"))
    return true;
  return false;
}

/**
 * Crawl a page and return all meaningful images.
 * Scans <img> tags, <picture>/<source> elements with srcset.
 * Filters out data: URIs, SVGs, and images with small explicit dimensions (<50px).
 */
async function discoverImages(pageUrl: string): Promise<DiscoveredImage[]> {
  const surface = await crawlSurface(pageUrl);
  const html = surface.rawHtml;

  const images: DiscoveredImage[] = [];

  // 1. Parse <img> tags from HTML
  const imgTagRegex = /<img\b[^>]*>/gi;
  const imgTags = html.match(imgTagRegex) ?? [];

  for (const tag of imgTags) {
    const rawSrc = getAttr(tag, "src");
    if (!rawSrc) continue;

    const src = resolveUrl(rawSrc, pageUrl);
    if (shouldSkipUrl(src)) continue;

    const alt = getAttr(tag, "alt");
    const width = parseInt(getAttr(tag, "width"), 10) || 0;
    const height = parseInt(getAttr(tag, "height"), 10) || 0;

    // Filter out tiny images (likely icons/spacers) when explicit dimensions are set
    if (width > 0 && width < 50) continue;
    if (height > 0 && height < 50) continue;

    images.push({ src, alt, width, height });
  }

  // 2. Parse <source> elements with srcset (covers both standalone and inside <picture>)
  const sourceTagRegex = /<source\b[^>]*>/gi;
  const sourceTags = html.match(sourceTagRegex) ?? [];

  for (const tag of sourceTags) {
    const srcset = getAttr(tag, "srcset");
    if (!srcset) continue;

    const src = firstUrlFromSrcset(srcset, pageUrl);
    if (!src) continue;
    if (shouldSkipUrl(src)) continue;

    const width = parseInt(getAttr(tag, "width"), 10) || 0;
    const height = parseInt(getAttr(tag, "height"), 10) || 0;

    if (width > 0 && width < 50) continue;
    if (height > 0 && height < 50) continue;

    images.push({ src, alt: "", width, height });
  }

  // Deduplicate by src
  const seen = new Set<string>();
  const unique: DiscoveredImage[] = [];
  for (const img of images) {
    if (!seen.has(img.src)) {
      seen.add(img.src);
      unique.push(img);
    }
  }

  return unique;
}

/**
 * Classify images as product screenshots vs stock/logo/icon/diagram using LLM vision.
 * Processes in batches to stay within context limits.
 */
async function classifyImages(
  images: DiscoveredImage[],
): Promise<Map<string, { isProductScreenshot: boolean; reason: string }>> {
  const results = new Map<
    string,
    { isProductScreenshot: boolean; reason: string }
  >();

  if (images.length === 0) return results;

  // Process images in batches of 5 to avoid token limits
  const BATCH_SIZE = 5;
  for (let i = 0; i < images.length; i += BATCH_SIZE) {
    const batch = images.slice(i, i + BATCH_SIZE);
    const imageBuffers: Buffer[] = [];
    const validBatchImages: DiscoveredImage[] = [];

    // Fetch each image in the batch
    for (const img of batch) {
      try {
        validateUrlForFetch(img.src);
        const response = await fetch(img.src, { signal: AbortSignal.timeout(10_000) });
        if (!response.ok) continue;
        const contentType = response.headers.get("content-type") ?? "";
        // Skip SVGs that slipped through
        if (contentType.includes("svg")) continue;
        const arrayBuffer = await response.arrayBuffer();
        imageBuffers.push(Buffer.from(arrayBuffer));
        validBatchImages.push(img);
      } catch {
        // Skip images that fail SSRF validation or fetch
        results.set(img.src, {
          isProductScreenshot: false,
          reason: "Could not fetch image",
        });
      }
    }

    if (validBatchImages.length === 0) continue;

    const imageList = validBatchImages
      .map(
        (img, idx) =>
          `Image ${idx + 1}: URL="${img.src}", alt="${img.alt}", ${img.width}x${img.height}`,
      )
      .join("\n");

    const prompt = `<task>
You are classifying images from a marketing website. For each image, determine whether it is a product screenshot (a screenshot showing the actual software product UI) or something else (stock photo, logo, icon, illustration, diagram, decorative image, headshot, etc.).

A product screenshot typically shows:
- A software application interface with navigation, buttons, forms, tables, charts, or dashboards
- A browser window or app window showing the product
- A cropped view of product UI elements

NOT product screenshots:
- Company logos or partner logos
- Stock photography of people or objects
- Icons or simple graphics
- Architectural diagrams or flowcharts
- Marketing illustrations or abstract art
- Headshots or team photos
- Social proof badges or award icons
</task>

<images>
${imageList}
</images>

Respond with valid JSON only:
{"classifications": [{"url": "...", "isProductScreenshot": true/false, "reason": "brief reason"}, ...]}`;

    try {
      const response = await llmVision(prompt, imageBuffers);
      const parsed = ClassifyImageSchema.parse(
        JSON.parse(cleanJsonResponse(response)),
      );

      for (const c of parsed.classifications) {
        // Match back to original images by index or URL
        const matchingImg = validBatchImages.find((img) =>
          c.url.includes(new URL(img.src).pathname),
        );
        const url = matchingImg?.src ?? c.url;
        results.set(url, {
          isProductScreenshot: c.isProductScreenshot,
          reason: c.reason,
        });
      }

      // Any images in batch not in results get default classification
      for (const img of validBatchImages) {
        if (!results.has(img.src)) {
          results.set(img.src, {
            isProductScreenshot: false,
            reason: "Not classified by LLM",
          });
        }
      }
    } catch {
      // If LLM call fails, mark all as unknown
      for (const img of validBatchImages) {
        results.set(img.src, {
          isProductScreenshot: false,
          reason: "Classification failed",
        });
      }
    }
  }

  return results;
}

// ── Tool Registration ────────────────────────────────────────────────

export function registerTools(server: McpServer): void {
  // Tool 1: audit_page_assets
  server.tool(
    "audit_page_assets",
    "Find all product screenshots on a marketing page and check if they still match the current product UI. Processing time: ~1-3 minutes depending on number of images (max 30).",
    {
      marketing_url: z
        .string()
        .url()
        .describe("Marketing page URL to scan for product screenshots"),
      product_url: z
        .string()
        .url()
        .describe(
          "Live product URL to capture current state for comparison",
        ),
    },
    async ({ marketing_url, product_url }) => {
      try {
        // 1. Discover images on the marketing page
        let images = await discoverImages(marketing_url);

        if (images.length === 0) {
          const assessment: StaleAssessment = {
            screenshots: [],
            summary: {
              total: 0,
              current: 0,
              likelyStale: 0,
              definitelyStale: 0,
            },
          };
          return {
            content: [
              { type: "text" as const, text: JSON.stringify(assessment, null, 2) },
            ],
          };
        }

        // 2. Cap images at 30 to avoid excessive processing
        let truncatedWarning: string | undefined;
        if (images.length > 30) {
          truncatedWarning = `Truncated: ${images.length} images found, processing first 30 only.`;
          images = images.slice(0, 30);
        }

        // 3. Classify which images are product screenshots
        const classifications = await classifyImages(images);

        // 4. Capture current product state
        const currentProductScreenshot = await captureScreenshot(product_url);

        // 5. Compare each product screenshot against current state
        const screenshots: Screenshot[] = [];

        for (const img of images) {
          const classification = classifications.get(img.src);
          const isProduct = classification?.isProductScreenshot ?? false;

          if (isProduct) {
            try {
              const comparison = await compareVisual(
                img.src,
                currentProductScreenshot,
              );

              screenshots.push({
                url: img.src,
                pageUrl: marketing_url,
                isProductScreenshot: true,
                staleness: comparison.staleness,
                confidence: comparison.confidence,
                explanation: comparison.explanation,
              });
            } catch (err) {
              screenshots.push({
                url: img.src,
                pageUrl: marketing_url,
                isProductScreenshot: true,
                staleness: "likely-stale",
                confidence: 0,
                explanation: `Comparison failed: ${err instanceof Error ? err.message : String(err)}`,
              });
            }
          } else {
            screenshots.push({
              url: img.src,
              pageUrl: marketing_url,
              isProductScreenshot: false,
              staleness: "current",
              confidence: 1,
              explanation:
                classification?.reason ?? "Not a product screenshot",
            });
          }
        }

        // 6. Build assessment
        const productScreenshots = screenshots.filter(
          (s) => s.isProductScreenshot,
        );
        const assessment: StaleAssessment = {
          screenshots,
          summary: {
            total: productScreenshots.length,
            current: productScreenshots.filter(
              (s) => s.staleness === "current",
            ).length,
            likelyStale: productScreenshots.filter(
              (s) => s.staleness === "likely-stale",
            ).length,
            definitelyStale: productScreenshots.filter(
              (s) => s.staleness === "definitely-stale",
            ).length,
          },
        };

        // Move currentProductBase64 to top-level instead of per-screenshot
        const result = {
          ...assessment,
          ...(truncatedWarning ? { truncatedWarning } : {}),
          currentProductBase64: currentProductScreenshot.toString("base64"),
        };

        return {
          content: [
            { type: "text" as const, text: JSON.stringify(result, null, 2) },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Tool 2: find_screenshots
  server.tool(
    "find_screenshots",
    "Detect product screenshots on a page and classify each image (product screenshot vs stock/logo/icon/diagram). Processing time: ~30-60 seconds.",
    {
      url: z
        .string()
        .url()
        .describe("URL to scan for images"),
    },
    async ({ url }) => {
      try {
        // 1. Discover images
        const images = await discoverImages(url);

        if (images.length === 0) {
          return {
            content: [
              {
                type: "text" as const,
                text: JSON.stringify({ images: [], total: 0, productScreenshots: 0 }, null, 2),
              },
            ],
          };
        }

        // 2. Classify images
        const classifications = await classifyImages(images);

        // 3. Build result
        const result = images.map((img) => {
          const classification = classifications.get(img.src);
          return {
            url: img.src,
            alt: img.alt,
            width: img.width,
            height: img.height,
            isProductScreenshot: classification?.isProductScreenshot ?? false,
            reason: classification?.reason ?? "Unknown",
          };
        });

        const productCount = result.filter((r) => r.isProductScreenshot).length;

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(
                {
                  images: result,
                  total: result.length,
                  productScreenshots: productCount,
                },
                null,
                2,
              ),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Tool 3: check_freshness
  server.tool(
    "check_freshness",
    "Check if a single screenshot still matches the current product UI. Processing time: ~30-45 seconds.",
    {
      screenshot_url: z
        .string()
        .url()
        .describe("URL of the screenshot image to check"),
      product_url: z
        .string()
        .url()
        .describe("Live product URL to capture current state"),
      product_area: z
        .string()
        .optional()
        .describe(
          "Which part of the product this screenshot shows, e.g. 'dashboard', 'settings'",
        ),
    },
    async ({ screenshot_url, product_url, product_area }) => {
      try {
        // 1. Validate screenshot URL for SSRF
        validateUrlForFetch(screenshot_url);

        // 2. Capture current product state
        const currentProductScreenshot = await captureScreenshot(product_url);

        // 3. Compare
        const comparison = await compareVisual(
          screenshot_url,
          currentProductScreenshot,
          product_area ? { productArea: product_area } : undefined,
        );

        const screenshot: Screenshot = {
          url: screenshot_url,
          pageUrl: product_url,
          isProductScreenshot: true,
          staleness: comparison.staleness,
          confidence: comparison.confidence,
          explanation: comparison.explanation,
        };

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(screenshot, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );
}
