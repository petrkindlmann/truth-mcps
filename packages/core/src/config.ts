/**
 * Runtime configuration for truth-mcps core.
 * All values are read from environment variables with sensible defaults.
 */

/** Crawl timeout in milliseconds. Default: 30000 (30s) */
export function getCrawlTimeoutMs(): number {
  const val = process.env.TRUTH_CRAWL_TIMEOUT_MS;
  if (val) {
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 30_000;
}

/** User-Agent string for Playwright. Default: Chrome 131 on macOS */
export function getUserAgent(): string {
  return (
    process.env.TRUTH_USER_AGENT ??
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"
  );
}

/** Max concurrent LLM calls. Default: 5 */
export function getLlmConcurrency(): number {
  const val = process.env.TRUTH_LLM_CONCURRENCY;
  if (val) {
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed > 0) return parsed;
  }
  return 5;
}
