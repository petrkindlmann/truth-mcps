import { chromium, type Browser, type Page } from "playwright";
import type { Surface } from "./types.js";
import { validateUrlForFetch } from "./utils.js";
import { getCrawlTimeoutMs, getUserAgent } from "./config.js";
import { logger } from "./logger.js";

let browser: Browser | null = null;
let browserLaunchPromise: Promise<Browser> | null = null;

async function getBrowser(): Promise<Browser> {
  if (browser && browser.isConnected()) {
    return browser;
  }
  // Mutex: if a launch is already in progress, wait for it
  if (browserLaunchPromise) {
    return browserLaunchPromise;
  }
  browserLaunchPromise = chromium.launch({ headless: true });
  try {
    browser = await browserLaunchPromise;
    return browser;
  } finally {
    browserLaunchPromise = null;
  }
}

export async function closeBrowser(): Promise<void> {
  if (browser) {
    await browser.close();
    browser = null;
  }
}

export function guessSurfaceType(url: string): Surface["type"] {
  const u = url.toLowerCase();
  if (u.includes("pricing")) return "pricing";
  if (
    u.includes("changelog") ||
    u.includes("updates") ||
    u.includes("whats-new")
  )
    return "changelog";
  if (
    u.includes("help") ||
    u.includes("support") ||
    u.includes("helpcenter") ||
    u.includes("help-center")
  )
    return "helpcenter";
  if (u.includes("docs") || u.includes("documentation")) return "docs";
  if (u.includes("app.") || u.includes("dashboard")) return "app";
  if (
    u.includes("blog") ||
    u.includes("landing") ||
    u.includes("features") ||
    u.includes("product")
  )
    return "marketing";
  return "other";
}

async function getPageText(page: Page): Promise<string> {
  return page.evaluate(
    // @ts-expect-error -- `document` exists in the browser evaluate context
    () => (document.body?.innerText as string) ?? "",
  );
}

/**
 * Expand hidden content on a page:
 * - Click elements with aria-expanded="false"
 * - Click buttons/links matching "see more", "show all", "view all", "expand", etc.
 * - Toggle pricing period switches (monthly/annual)
 *
 * Returns array of { stateLabel, text } for each distinct state captured.
 */
async function expandPageStates(page: Page): Promise<{ stateLabel: string; text: string }[]> {
  const states: { stateLabel: string; text: string }[] = [];

  // 1. Expand all collapsed accordions/sections
  try {
    const expandables = await page.$$('[aria-expanded="false"]');
    for (const el of expandables.slice(0, 20)) {
      try {
        await el.click();
        await page.waitForTimeout(300);
      } catch {
        // Element might not be clickable
      }
    }

    const expandPatterns = [
      "text=/see (all|more)/i",
      "text=/show (all|more)/i",
      "text=/view (all|more)/i",
      "text=/expand/i",
      "text=/compare (all )?plans/i",
      "text=/all features/i",
      "text=/full (list|details)/i",
    ];

    for (const pattern of expandPatterns) {
      try {
        const buttons = await page.$$(pattern);
        for (const btn of buttons.slice(0, 5)) {
          try {
            await btn.click();
            await page.waitForTimeout(300);
          } catch {
            // Ignore click failures
          }
        }
      } catch {
        // Pattern match failures
      }
    }

    const expandedText = await getPageText(page);
    states.push({ stateLabel: "expanded", text: expandedText });
  } catch (err) {
    logger.warn("State expansion failed", {
      error: err instanceof Error ? err.message : String(err),
    });
  }

  // 2. Toggle pricing period switches (monthly ↔ annual)
  // Track clicked elements to avoid toggling back
  const clickedLabels = new Set<string>();
  const togglePatterns = [
    "text=/annual/i",
    "text=/yearly/i",
    "text=/monthly/i",
  ];

  for (const pattern of togglePatterns) {
    try {
      const toggles = await page.$$(pattern);
      for (const toggle of toggles.slice(0, 3)) {
        const tagName = await toggle.evaluate(
          // @ts-expect-error -- runs in browser context
          (el: Element) => el.tagName.toLowerCase(),
        );
        const role = await toggle.getAttribute("role");
        const isInteractive =
          tagName === "button" ||
          tagName === "a" ||
          tagName === "input" ||
          tagName === "label" ||
          role === "tab" ||
          role === "switch" ||
          role === "radio" ||
          role === "button";

        if (!isInteractive) continue;

        const label = ((await toggle.textContent()) ?? "").trim().slice(0, 40);
        if (clickedLabels.has(label)) continue;
        clickedLabels.add(label);

        try {
          const textBefore = await getPageText(page);
          await toggle.click();
          await page.waitForTimeout(500);

          const toggledText = await getPageText(page);
          // Only capture if the page content actually changed
          if (toggledText !== textBefore) {
            states.push({ stateLabel: `toggle: ${label}`, text: toggledText });
          }
        } catch {
          // Toggle click failed
        }
        break;
      }
    } catch {
      // Pattern not found
    }
  }

  return states;
}

export async function crawlSurface(
  url: string,
  type?: Surface["type"],
): Promise<Surface> {
  // SSRF protection: validate URL before Playwright navigation
  validateUrlForFetch(url);

  const b = await getBrowser();
  const page = await b.newPage({
    userAgent: getUserAgent(),
  });

  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: getCrawlTimeoutMs() });

    const title = await page.title();
    const rawText = await getPageText(page);
    const rawHtml = await page.content();

    const stateTexts = await expandPageStates(page);

    const uniqueStates = stateTexts.filter(
      (s) => s.text.length > rawText.length * 0.05 && s.text !== rawText,
    );

    return {
      url,
      type: type ?? guessSurfaceType(url),
      title,
      crawledAt: new Date().toISOString(),
      rawText,
      rawHtml,
      stateTexts: uniqueStates.length > 0 ? uniqueStates : undefined,
    };
  } finally {
    await page.close();
  }
}

const CRAWL_CONCURRENCY = 3;

/**
 * Crawls multiple URLs with limited concurrency.
 * Continues on failure — failed URLs are skipped and logged.
 */
export async function crawlMultiple(urls: string[]): Promise<Surface[]> {
  const results: (Surface | null)[] = new Array(urls.length).fill(null);

  // Process in batches of CRAWL_CONCURRENCY
  for (let i = 0; i < urls.length; i += CRAWL_CONCURRENCY) {
    const batch = urls.slice(i, i + CRAWL_CONCURRENCY);
    const batchResults = await Promise.all(
      batch.map(async (url, batchIdx) => {
        try {
          return await crawlSurface(url);
        } catch (err) {
          const msg = err instanceof Error ? err.message : String(err);
          logger.warn("Failed to crawl URL", { url, error: msg });
          return null;
        }
      }),
    );
    for (let j = 0; j < batchResults.length; j++) {
      results[i + j] = batchResults[j];
    }
  }

  return results.filter((r): r is Surface => r !== null);
}

export async function captureScreenshot(url: string): Promise<Buffer> {
  // SSRF protection
  validateUrlForFetch(url);

  const b = await getBrowser();
  const page = await b.newPage({
    userAgent: getUserAgent(),
  });

  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: getCrawlTimeoutMs() });
    const screenshot = await page.screenshot({ fullPage: true, type: "png" });
    return Buffer.from(screenshot);
  } finally {
    await page.close();
  }
}
