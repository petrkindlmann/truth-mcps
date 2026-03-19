# DemoDrift — Concept

## What it does

DemoDrift crawls a marketing page, finds every image that is a product screenshot (filtering out stock photos, logos, icons, and illustrations), captures the current state of the live product via Playwright, and uses a vision model to assess whether each marketing screenshot still accurately represents the product. It outputs a staleness report with confidence scores and explanations of what changed.

## Why it exists

Product screenshots go stale silently. The mechanism:

1. Product ships a redesign (new nav, new color scheme, renamed features).
2. Marketing site has 20-50 product screenshots spread across homepage, feature pages, blog posts, and docs.
3. Nobody has a list of all product screenshots and where they live.
4. PMM updates the homepage hero. Maybe the feature page. The blog post from 8 months ago? Forgotten.
5. Prospects see a screenshot that doesn't match what they see in the trial. Trust erodes at the earliest funnel stage.

Testmo wrote an entire engineering blog post about automating screenshot generation via Selenium because this problem is so painful. But that solves creation, not detection. You still need to know which screenshots are stale before you can replace them.

Visual regression tools (Percy, Chromatic) solve a different problem: they detect when the product UI changes unexpectedly between deploys. DemoDrift detects when marketing assets no longer match the product that already changed intentionally.

## How it works

### Step 1: Crawl marketing page

Load the marketing page in Playwright. Extract all `<img>` elements, `<picture>` sources, and CSS background images. Collect each image URL along with its context (surrounding text, alt text, page section).

### Step 2: Classify images

Each image is sent to a vision model with the prompt:

> "Is this image a screenshot of a software product UI? Or is it a stock photo, logo, icon, illustration, diagram, or decorative graphic? Classify and explain."

Only images classified as product screenshots proceed to comparison. This filtering step is critical — a typical marketing page has 15-30 images and only 3-8 are product screenshots.

### Step 3: Capture current product state

Navigate Playwright to the live product URL. Capture a full-page screenshot. If the marketing screenshot appears to show a specific product area (inferred from surrounding text, e.g., "Our powerful dashboard"), the comparator attempts to navigate to that area of the product.

This is the hardest step. The tool may not know exactly which product screen a marketing screenshot depicts. The surrounding text on the marketing page provides hints: "Analytics dashboard," "Team settings," "Billing page."

### Step 4: Compare

Each marketing screenshot is compared against the current product screenshot using a vision model. The prompt:

> "Image A is from a marketing website. Image B is the current product UI. Does Image A still accurately represent the product? Check for:
> - Navigation structure changes (sidebar vs top bar, menu items)
> - Color scheme or brand changes
> - Feature additions or removals visible in the UI
> - Layout changes (where elements are positioned)
> - Renamed elements (buttons, tabs, menu items)
> 
> Ignore: minor spacing differences, font rendering, data content differences.
> Classify as: current (still accurate), likely-stale (some notable differences), definitely-stale (major changes make this misleading)."

### Step 5: Score and report

Each screenshot gets:
- `staleness`: current / likely-stale / definitely-stale
- `confidence`: 0-1 (how confident the vision model is in its assessment)
- `explanation`: what specifically changed (e.g., "Screenshot shows horizontal tab navigation. Current product uses vertical sidebar.")

Screenshots are ranked by a combination of staleness severity and page prominence (homepage > features page > deep blog post).

## Who uses it and when

**Primary buyer: PMM / Content Lead.** Trigger: product redesign, major release, quarterly asset review. Uses it to find which screenshots to update and prioritize the work.

**Secondary buyer: Design Lead.** Trigger: brand refresh, UI overhaul. Uses it to see the blast radius of a design change across marketing assets.

**Tertiary buyer: Founder.** Trigger: "I know our screenshots are old but I don't know which ones." Uses it as a one-time audit.

**Frequency:** Monthly monitoring ideally. Intensive after UI changes. Episodic at smaller companies.

## What makes it different from adjacent tools

| Tool | What it does | What it misses |
|------|-------------|----------------|
| Percy / Chromatic | Detects unexpected UI changes between deploys | Doesn't compare marketing assets against the product |
| Testmo (screenshot automation) | Auto-generates new product screenshots | Doesn't tell you which existing screenshots are stale |
| VisualPing | Detects page changes | Pixel-level change detection, not semantic staleness assessment |
| Storylane / Navattic | Creates interactive demos | Doesn't audit existing static screenshots |

DemoDrift is the only tool that answers: "Which product screenshots on my marketing site no longer match my actual product?"

## Technical challenges

1. **Image classification accuracy.** Distinguishing product screenshots from stock photos, illustrations, and decorative mockups requires reliable vision model classification. Heavily stylized marketing images (product UI inside a MacBook frame with annotations) are the hardest case.

2. **Product area matching.** When a marketing page has a screenshot of the "Settings" page, the tool needs to navigate the product to Settings and take a comparison screenshot. Inferring which product area a marketing screenshot depicts from surrounding context is unreliable.

3. **Semantic vs. pixel comparison.** A product screenshot with different sample data should be classified as "current." A screenshot with the same data but different navigation should be "stale." Vision models handle this better than pixel diffing, but calibration is needed.

4. **Annotated and framed screenshots.** Marketing teams add device frames, arrows, highlights, cropping, and overlays to product screenshots. The comparator must see through the annotations to the underlying UI.

5. **Scale.** A marketing site with 30 blog posts could have 100+ images. Classification + comparison for each is expensive (vision model API calls). Batching and caching strategies are needed.

## UX challenges

1. **False positives on intentionally stylized images.** If the marketing team uses an abstract/simplified version of the UI (common for hero sections), the tool might flag it as stale. Need a way to mark images as "intentionally simplified."

2. **Side-by-side display.** The report needs to show the marketing screenshot next to the current product state so the user can verify the assessment. This means the output includes image data, not just text.

3. **Product area hints.** When the tool can't figure out which product screen a screenshot depicts, it needs to ask. The UX should handle "I don't know which screen this is from" gracefully.

## Risks

- **Product risk:** Vision model comparison may not be reliable enough for production use. If confidence is consistently low, the tool provides little value.
- **Technical risk:** Product screenshots inside device frames, with annotations, or heavily cropped may fool the classifier.
- **Adoption risk:** Finding stale screenshots is only half the battle — replacing them is tedious manual work. Detection without easy remediation limits perceived value.
- **Trust risk:** A false positive that flags a current screenshot as stale makes users distrust all results.

## Acceptance criteria for MVP

1. Identifies product screenshot images on a web page (distinguishes from stock photos, logos, icons)
2. Captures current state of the live product via Playwright
3. Produces a staleness assessment with confidence level for each screenshot
4. Provides explanation of what changed for each stale screenshot
5. Ranks screenshots by staleness severity × page prominence
6. Handles screenshots with device frames and basic annotations
7. Correctly classifies at least 80% of images (product screenshot vs other)
8. Processing completes within 5 minutes for a page with 15 images
9. Output includes image URLs for side-by-side verification
10. JSON output matches the StaleAssessment schema

## What it does NOT do

- Does not analyze videos or GIFs (v0.1 is images only)
- Does not scan multiple pages in one call (run audit_page_assets per page)
- Does not generate replacement screenshots
- Does not scan PPTX, PDF, or uploaded files
- Does not access authenticated product pages
- Does not track historical staleness or alert on changes
