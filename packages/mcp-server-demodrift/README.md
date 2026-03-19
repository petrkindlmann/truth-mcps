# DemoDrift

Find stale product screenshots on your marketing site.

## Problem

Your product got a redesign 3 months ago. Your marketing site still shows the old UI. Your blog posts from last year have screenshots of features that were renamed. Your sales deck has a "product tour" GIF showing a nav bar that no longer exists.

Nobody notices until a prospect says "the product looks different from your website."

Visual regression tools (Percy, Chromatic) check if your **product** changed unexpectedly. DemoDrift checks if your **marketing assets** still match your product.

## Who this is for

- Product marketers maintaining a marketing site
- Content teams publishing blog posts with product screenshots
- Founders who know their screenshots are stale but don't know which ones

## Quickstart

```bash
npx mcp-server-demodrift
```

```json
{
  "mcpServers": {
    "demodrift": {
      "command": "npx",
      "args": ["mcp-server-demodrift"],
      "env": {
        "ANTHROPIC_API_KEY": "sk-ant-..."
      }
    }
  }
}
```

Then ask your agent:

> "Check if the product screenshots on https://acme.com are still accurate. The live product is at https://app.acme.com"

## Example

**Input:** Marketing page URL + live product URL.

**Output:**
```json
{
  "summary": {
    "total": 14,
    "current": 8,
    "likelyStale": 4,
    "definitelyStale": 2
  },
  "screenshots": [
    {
      "url": "https://acme.com/images/dashboard-hero.png",
      "pageUrl": "https://acme.com",
      "staleness": "definitely-stale",
      "confidence": 0.92,
      "explanation": "Screenshot shows the old top navigation bar (horizontal tabs). Current product uses a vertical sidebar navigation. The overall layout has changed significantly."
    }
  ]
}
```

## MCP Tools

| Tool | Description | Input |
|------|-------------|-------|
| `audit_page_assets` | Find all product screenshots on a page and check freshness | `{ marketing_url, product_url }` |
| `find_screenshots` | Detect product screenshots on a page (no comparison) | `{ url }` |
| `check_freshness` | Check if one screenshot still matches the product | `{ screenshot_url, product_url, product_area? }` |

## What this is NOT

- **Not visual regression testing.** Percy/Chromatic check if your product UI changed between deploys. DemoDrift checks if your marketing screenshots still represent the current product.
- **Not screenshot automation.** Testmo auto-generates screenshots for your site. DemoDrift finds which existing screenshots are stale.
- **Not a pixel diff tool.** A button moving 5px is not drift. The navigation bar being completely redesigned is drift. DemoDrift uses semantic visual comparison, not pixel matching.

## Current Limitations

- Requires vision-capable LLM API key
- Cannot analyze videos or GIFs in v0.1 (images only)
- Needs a hint about which product area a screenshot shows for best accuracy
- Product must be accessible via public URL (no auth)
- Intentionally stylized marketing visuals (abstract illustrations, simplified mockups) may produce false positives

## Roadmap

See [docs/vision.md](docs/vision.md).
