# DemoDrift — Spec (MVP)

## Inputs

- Marketing page URL (page containing product screenshots)
- Live product URL (current product state to compare against)
- Optional: `product_area` hint (e.g., "dashboard", "settings")
- Required: Vision-capable LLM API key

## Processing steps

1. **Crawl** marketing page with Playwright
2. **Find images** — collect all `<img>` elements with src URLs
3. **Classify images** — use vision model to classify each as: product screenshot, stock photo, logo, icon, illustration, diagram, other. Keep only product screenshots.
4. **Capture current state** — take Playwright screenshot of the live product URL
5. **Compare** each product screenshot against current product state using vision model
6. **Score staleness** — current, likely-stale, definitely-stale based on: nav changes, color scheme, layout, feature presence, UI element changes
7. **Generate report** with staleness assessments ranked by page prominence

## Outputs

### StaleAssessment (JSON)

```
{
  summary: { total, current, likelyStale, definitelyStale }
  screenshots: [{
    url,           // image URL
    pageUrl,       // page it was found on
    staleness,     // "current" | "likely-stale" | "definitely-stale"
    confidence,    // 0-1
    explanation    // what changed
  }]
}
```

## Image classification prompt

"Is this image a screenshot of a software product UI? Or is it a stock photo, logo, icon, illustration, diagram, or decorative graphic? Answer with one classification and confidence."

## Staleness comparison prompt

"Compare these two images. Image A is a marketing screenshot. Image B is the current product UI. Does Image A still accurately represent the product? Check for: navigation changes, color scheme changes, feature additions or removals, layout changes, renamed elements. Ignore minor spacing or font rendering differences. Classify as: current (still accurate), likely-stale (some notable differences), definitely-stale (major changes make this misleading)."

## MVP scope

**In scope:**
- Static images on public pages
- Semantic visual comparison via vision model
- Single marketing page per run
- JSON + Markdown output

**Out of scope for MVP:**
- Videos, GIFs, embedded demos
- Multiple pages per run (use audit_page_assets per page)
- PPTX/PDF scanning
- Authenticated product pages
- Auto-screenshot generation
