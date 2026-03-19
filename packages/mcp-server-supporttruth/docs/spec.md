# SupportTruth — Spec (MVP)

## What it does

SupportTruth crawls a help center, extracts every claim each article makes about product behavior, pricing, and features, then compares those claims against the current pricing page and (optionally) the live product. It produces a prioritized list of articles that contain inaccurate information, ranked by estimated traffic and error severity.

## Why it exists

Every knowledge base guide says "audit your content quarterly." In practice:

- A human skimming 300+ articles for accuracy takes 40-80 hours
- Humans catch maybe 60% of issues on a good day
- After a product redesign, nobody knows which of the 300 articles reference the old UI
- After a pricing change, nobody knows which articles mention the old plan name
- Support agents using stale macros give wrong answers and escalate tickets

The core problem: **KB content is written against a point-in-time product state. The product changes. The content doesn't. Nobody detects the gap automatically.**

Document360, KnowledgeOwl, and Zendesk Guide provide analytics (traffic, helpfulness ratings) but they don't compare article content against product reality. Vale and Acrolinx check grammar and tone but not factual accuracy. SupportTruth is the only tool that cross-references what help articles say against what the product and pricing page actually show.

## How it works

### Step 1: Discover articles

Starting from the help center root URL:

1. Check for `sitemap.xml` — if present, extract all article URLs
2. If no sitemap, crawl the navigation structure — follow category links, subcategory links, article links
3. Deduplicate URLs
4. Respect `robots.txt`
5. Cap at `max_articles` (default 50)

**Article URL heuristics:**
- URLs containing `/articles/`, `/help/`, `/docs/`, `/support/`, `/kb/`
- URLs under the help center domain
- Exclude: login pages, search results, category index pages (keep only leaf content pages)

### Step 2: Crawl each article

For each discovered article URL:
- Render with Playwright (JS rendering, wait for content)
- Extract: title, body text, any images (URLs), last-updated date if visible
- Store as a `Surface` object with type `helpcenter`

### Step 3: Extract testable claims from each article

Send article text to LLM with prompt:

"Extract every specific, testable claim this help article makes about the product. Focus on:
- Plan names referenced (e.g., 'the Pro plan')
- Prices mentioned (e.g., '$49/month')
- Feature names (e.g., 'Advanced Analytics')
- UI locations (e.g., 'Click Export in the top-right corner')
- Workflow steps (e.g., 'Go to Settings > Billing > Upgrade')
- Limits (e.g., 'up to 10 team members')
- Policies (e.g., '30-day refund policy')

Skip general descriptions and marketing language. Only extract claims that could be verified as correct or incorrect against the current product."

Return as structured JSON: array of claims with type classification.

### Step 4: Crawl reference surfaces

- Crawl the pricing page URL (if provided) — extract current plan names, prices, limits, features
- Crawl the product URL (if provided) — extract visible navigation, feature names, UI elements

### Step 5: Compare claims against references

For each article claim:

**Plan name check:** Does the article reference a plan name that doesn't appear on the current pricing page? → `wrong-plan-name`

**Price check:** Does the article mention a price that doesn't match the pricing page? → `wrong-price`

**Feature name check:** Does the article reference a feature by a name that doesn't appear in the product or pricing page? Check for renames (entity resolver). → `wrong-feature`

**UI location check:** If the article says "click X in the top-right corner" or "go to Settings > Y", and the product URL is provided, check if that navigation path exists. → `wrong-steps` or `removed-feature`

**Limit check:** Does the article state a limit that doesn't match the pricing page? → falls under `wrong-price` or plan mismatch

**Screenshot check:** Flag any images in the article as potentially stale (basic heuristic — if the article was last updated >6 months ago and contains screenshots, flag for review). Full screenshot comparison is deferred to DemoDrift integration.

### Step 6: Classify issues

Each issue gets:
- **type**: `wrong-plan-name`, `wrong-price`, `wrong-feature`, `stale-screenshot`, `removed-feature`, `wrong-steps`, `other`
- **severity**: `critical` (price/plan wrong, feature removed), `warning` (name change, step change), `info` (potential staleness, minor wording)
- **articleSays**: exact text from the article
- **currentTruth**: what the reference surface says instead
- **detail**: human-readable explanation

### Step 7: Estimate article traffic

Without API access to the KB platform, estimate traffic heuristically:

- **high**: article is linked from the help center homepage or top-level navigation, or has a generic high-traffic title ("Getting Started", "Pricing", "How to Export")
- **medium**: article is linked from a category page, 1-2 clicks from root
- **low**: article is deeply nested (3+ clicks from root) or has a very specific title
- **unknown**: cannot determine

### Step 8: Rank and generate report

Sort articles by: `severity × traffic` (critical+high first, info+low last).

Output:
- Summary: articles scanned, articles with issues, issues by type
- Top priority list: articles to fix first
- Full list: all articles with issues

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| `helpcenter_url` | Yes | Root URL of the help center |
| `pricing_url` | No | Pricing page URL for plan/price reference |
| `product_url` | No | Product URL for UI/feature reference |
| `max_articles` | No | Max articles to scan (default 50) |

## Outputs

```typescript
{
  helpcenterUrl: string,
  pricingUrl?: string,
  articlesScanned: number,
  articlesWithIssues: number,
  issuesByType: Record<string, number>,   // { "wrong-plan-name": 5, "removed-feature": 3, ... }
  topPriority: ArticleAudit[],            // sorted by severity × traffic
  allArticles: ArticleAudit[]             // full results
}
```

Where `ArticleAudit` is:

```typescript
{
  url: string,
  title: string,
  estimatedTraffic: "high" | "medium" | "low" | "unknown",
  overallSeverity: "critical" | "warning" | "info" | "ok",
  lastUpdated?: string,                   // if visible on the page
  issues: [{
    type: string,
    severity: "critical" | "warning" | "info",
    articleSays: string,
    currentTruth: string,
    detail: string
  }]
}
```

## Issue types

| Type | Severity | Example |
|------|----------|---------|
| `wrong-plan-name` | critical | Article says "Pro plan" but plan was renamed to "Growth" |
| `wrong-price` | critical | Article says "$29/mo" but pricing page shows $49/mo |
| `removed-feature` | critical | Article describes a button/feature that no longer exists |
| `wrong-feature` | warning | Article says "Advanced Filters" but feature is now "Smart Views" |
| `wrong-steps` | warning | Article describes a workflow path that changed (different menu location) |
| `stale-screenshot` | info | Article contains images and hasn't been updated in 6+ months |
| `other` | info | Other factual discrepancy detected |

## Help center platform handling

Different platforms structure their help centers differently:

| Platform | Discovery method | Article URL pattern |
|----------|-----------------|-------------------|
| Zendesk Guide | sitemap.xml or `/hc/` navigation | `/hc/{locale}/articles/{id}` |
| Intercom Articles | navigation crawl | `/en/articles/{id}` |
| Freshdesk | sitemap.xml or `/support/` navigation | `/support/solutions/articles/{id}` |
| Custom/static | navigation crawl | varies |
| Notion-based | navigation crawl | varies |

MVP handles all via generic crawling (sitemap + navigation). Platform-specific API integrations come later.

## MVP scope

**In scope:**
- Generic help center crawling (sitemap + navigation)
- Article text extraction
- Claim extraction (plan names, prices, features, UI references)
- Comparison against pricing page
- Traffic estimation heuristic
- Priority ranking
- JSON + Markdown output
- Max 50 articles per run

**Out of scope:**
- Zendesk/Intercom/Freshdesk API direct integration
- Real traffic data (uses heuristic)
- Macro and email template auditing
- Chatbot flow auditing
- Screenshot visual comparison within articles (uses DemoDrift later)
- Automated article corrections
- Continuous monitoring / alerting
