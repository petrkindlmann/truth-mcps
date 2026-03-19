# truth-infrastructure — Build Specification

Hand this file to Claude Code. It contains everything needed to scaffold and build the monorepo.

---

## What This Is

A TypeScript monorepo containing 4 MCP servers and 2 agent skills that audit consistency across customer-facing surfaces (pricing pages, help docs, marketing sites, product UI).

All packages share a core engine. Each MCP server exposes specific tools via the MCP protocol.

---

## Tech Stack

- TypeScript (strict)
- Node.js 20+
- pnpm workspaces (monorepo)
- `@modelcontextprotocol/sdk` for MCP servers
- Playwright for page crawling and screenshots
- Anthropic SDK or OpenAI SDK for LLM calls (claim extraction, comparison)
- Zod for schema validation
- Vitest for tests

---

## Monorepo Structure

```
truth-infrastructure/
├── package.json                 # pnpm workspace root
├── pnpm-workspace.yaml
├── tsconfig.base.json
├── README.md
│
├── packages/
│   ├── core/                    # shared engine — not published, internal dep
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   └── src/
│   │       ├── index.ts
│   │       ├── types.ts
│   │       ├── crawler.ts
│   │       ├── claim-extractor.ts
│   │       ├── comparator.ts
│   │       ├── entity-resolver.ts
│   │       ├── severity-scorer.ts
│   │       ├── report-generator.ts
│   │       └── visual-comparator.ts
│   │
│   ├── mcp-server-launchlint/   # MCP server #1
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── README.md
│   │   └── src/
│   │       ├── index.ts         # MCP server entry point
│   │       └── tools.ts         # tool definitions
│   │
│   ├── mcp-server-demodrift/    # MCP server #2
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── README.md
│   │   └── src/
│   │       ├── index.ts
│   │       └── tools.ts
│   │
│   ├── mcp-server-plantruth/    # MCP server #3
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── README.md
│   │   └── src/
│   │       ├── index.ts
│   │       └── tools.ts
│   │
│   └── mcp-server-supporttruth/ # MCP server #4
│       ├── package.json
│       ├── tsconfig.json
│       ├── README.md
│       └── src/
│           ├── index.ts
│           └── tools.ts
│
├── skills/
│   ├── expectation-gap/
│   │   └── SKILL.md
│   └── proof-graph/
│       └── SKILL.md
│
└── examples/
    └── sample-outputs/          # example JSON/MD reports for READMEs
```

---

## Shared Core (`packages/core`)

### types.ts

```typescript
export interface Surface {
  url: string;
  type: "pricing" | "marketing" | "helpcenter" | "changelog" | "docs" | "app" | "other";
  title: string;
  crawledAt: string;        // ISO timestamp
  rawText: string;
  rawHtml: string;
}

export interface Claim {
  id: string;
  surfaceUrl: string;
  text: string;              // exact text from the surface
  topic: string;             // normalized topic: "pro-plan-seats", "api-rate-limit", etc.
  type: "feature" | "limit" | "price" | "date" | "policy" | "commitment" | "other";
  confidence: number;        // 0-1, how confident the extractor is this is a real claim
}

export interface Conflict {
  id: string;
  topic: string;
  claims: Claim[];           // 2+ claims that disagree
  severity: "critical" | "warning" | "info";
  explanation: string;       // human-readable explanation of the conflict
  recommendation: string;    // what to fix
}

export interface AuditReport {
  id: string;
  createdAt: string;
  surfaces: Surface[];
  claims: Claim[];
  conflicts: Conflict[];
  summary: {
    surfacesScanned: number;
    claimsExtracted: number;
    conflictsFound: number;
    critical: number;
    warning: number;
    info: number;
  };
}

export interface Screenshot {
  url: string;               // image URL on the marketing page
  pageUrl: string;           // page it was found on
  isProductScreenshot: boolean;
  staleness: "current" | "likely-stale" | "definitely-stale";
  confidence: number;
  explanation: string;
}

export interface StaleAssessment {
  screenshots: Screenshot[];
  summary: {
    total: number;
    current: number;
    likelyStale: number;
    definitelyStale: number;
  };
}

export interface PlanData {
  planName: string;
  source: string;            // "stripe" | "pricing-page" | "help-docs" | etc.
  sourceUrl: string;
  price?: string;
  currency?: string;
  billingPeriod?: string;
  limits: Record<string, string>;    // { "seats": "10", "api_calls": "10000" }
  features: string[];
}

export interface PlanConflict {
  planName: string;
  field: string;             // "price" | "seats" | "name" | specific limit
  values: { source: string; sourceUrl: string; value: string }[];
  severity: "critical" | "warning" | "info";
  explanation: string;
}

export interface ArticleAudit {
  url: string;
  title: string;
  issues: {
    type: "wrong-plan-name" | "wrong-price" | "wrong-feature" | "stale-screenshot" | "removed-feature" | "wrong-steps" | "other";
    detail: string;
    severity: "critical" | "warning" | "info";
    currentTruth: string;
    articleSays: string;
  }[];
  overallSeverity: "critical" | "warning" | "info" | "ok";
  estimatedTraffic: "high" | "medium" | "low" | "unknown";
}
```

### crawler.ts

Crawls a URL and returns a `Surface` object.

- Uses Playwright in headless mode
- Waits for JS rendering (networkidle)
- Extracts full text content and HTML
- Handles common anti-bot measures (reasonable user agent, etc.)
- Timeout: 30 seconds per page
- Returns structured `Surface` object

Key function:
```typescript
export async function crawlSurface(url: string, type?: Surface["type"]): Promise<Surface>
export async function crawlMultiple(urls: string[]): Promise<Surface[]>
export async function captureScreenshot(url: string): Promise<Buffer>  // PNG screenshot
```

### claim-extractor.ts

Takes a `Surface` and extracts `Claim[]` using an LLM.

- Sends the surface text to an LLM with a structured prompt
- Prompt instructs the LLM to extract specific, verifiable claims about: features, pricing, limits, dates, policies, commitments
- Skips marketing fluff ("best-in-class") unless it's a specific verifiable assertion
- Returns Zod-validated array of Claims
- Each claim has a normalized `topic` for cross-surface matching

Key function:
```typescript
export async function extractClaims(surface: Surface): Promise<Claim[]>
```

LLM prompt should instruct:
- Extract only specific, verifiable assertions
- Normalize topics (e.g., "Pro plan seat limit" → topic: "pro-plan-seats")
- Classify claim type
- Assign confidence

### comparator.ts

Takes claims from multiple surfaces and finds conflicts.

- Groups claims by `topic` using the entity resolver
- For each topic with 2+ claims from different surfaces, compares values
- Uses LLM to classify: consistent, contradictory, one-is-vaguer, different-but-compatible
- Generates explanation and recommendation for each conflict
- Assigns severity: critical (price/limit wrong), warning (name inconsistency), info (wording difference)

Key function:
```typescript
export async function findConflicts(claims: Claim[]): Promise<Conflict[]>
export async function compareTwoClaims(a: Claim, b: Claim): Promise<{
  consistent: boolean;
  explanation: string;
  severity: Conflict["severity"];
}>
```

### entity-resolver.ts

Maps different names for the same entity across surfaces.

- "Pro" = "Professional" = "Pro Plan" = "pro_plan"
- "10K" = "10,000" = "10000"
- "unlimited" ≠ "up to 50GB" (this is a conflict, not a resolution)
- Uses string similarity + LLM fallback for ambiguous cases

Key function:
```typescript
export async function resolveEntities(claims: Claim[]): Promise<Claim[]>  // claims with normalized topics
```

### severity-scorer.ts

Scores conflict severity based on:
- Type: price/limit errors are critical, name mismatches are warning, wording differences are info
- Surface importance: pricing page > help docs > deep blog post
- Specificity: exact number mismatch > vague wording difference

Key function:
```typescript
export function scoreSeverity(conflict: Conflict): Conflict["severity"]
```

### report-generator.ts

Produces structured output from an `AuditReport`.

- JSON output (machine-readable)
- Markdown output (human-readable, suitable for terminal or README)
- Summary statistics

Key function:
```typescript
export function toJSON(report: AuditReport): string
export function toMarkdown(report: AuditReport): string
```

### visual-comparator.ts

Compares a marketing screenshot against current product state. Used by DemoDrift only.

- Takes an image URL (from marketing page) and a live product screenshot (Buffer)
- Sends both to a vision model
- Asks: "Does this marketing image still accurately represent this product UI? Check for: navigation changes, color scheme, feature additions/removals, layout changes. Ignore minor spacing differences."
- Returns staleness assessment with confidence and explanation

Key function:
```typescript
export async function compareVisual(
  marketingImage: string | Buffer,
  currentProductScreenshot: Buffer
): Promise<{ staleness: Screenshot["staleness"]; confidence: number; explanation: string }>
```

---

## MCP Server #1: LaunchLint

### Tools

#### `lint_launch`
- **Description:** Audit consistency across multiple customer-facing URLs
- **Input schema:**
  ```json
  {
    "urls": { "type": "array", "items": { "type": "string" }, "minItems": 2, "maxItems": 10 },
    "focus": { "type": "string", "enum": ["all", "pricing", "features", "dates"], "default": "all" }
  }
  ```
- **Processing:** crawlMultiple → extractClaims per surface → resolveEntities → findConflicts → scoreSeverity → generate report
- **Output:** `AuditReport` as JSON

#### `compare_surfaces`
- **Description:** Compare two specific URLs for claim-level consistency
- **Input schema:**
  ```json
  {
    "url_a": { "type": "string" },
    "url_b": { "type": "string" }
  }
  ```
- **Output:** subset of `AuditReport` with only these two surfaces

#### `extract_claims`
- **Description:** Extract all verifiable claims from a single URL
- **Input schema:**
  ```json
  {
    "url": { "type": "string" }
  }
  ```
- **Output:** `Claim[]`

#### `compare_claims` (ClaimDiff mode)
- **Description:** Compare old vs new version of a page and explain what claims changed
- **Input schema:**
  ```json
  {
    "before_url": { "type": "string" },
    "after_url": { "type": "string" }
  }
  ```
- **Processing:** Extract claims from both → match by topic → classify changes as: added, removed, strengthened, weakened, made vaguer, made more specific
- **Output:** List of claim changes with classification and business-language explanation

### README.md headline
> **LaunchLint** — Find inconsistencies across your pricing page, docs, and changelog before your customers do.

---

## MCP Server #2: DemoDrift

### Tools

#### `audit_page_assets`
- **Description:** Find all product screenshots on a marketing page and check if they're still current
- **Input schema:**
  ```json
  {
    "marketing_url": { "type": "string" },
    "product_url": { "type": "string" }
  }
  ```
- **Processing:** Crawl marketing page → find all `<img>` elements → classify which are product screenshots (vs stock photos, logos, icons, diagrams) using vision model → capture current product state via Playwright → compare each product screenshot against current state → score staleness
- **Output:** `StaleAssessment`

#### `find_screenshots`
- **Description:** Detect product screenshots on a page (without comparing)
- **Input schema:**
  ```json
  {
    "url": { "type": "string" }
  }
  ```
- **Output:** List of image URLs with `isProductScreenshot` classification

#### `check_freshness`
- **Description:** Check if a single screenshot still matches the product
- **Input schema:**
  ```json
  {
    "screenshot_url": { "type": "string" },
    "product_url": { "type": "string" },
    "product_area": { "type": "string", "description": "Which part of the product this screenshot shows, e.g. 'dashboard', 'settings'" }
  }
  ```
- **Output:** Single `Screenshot` assessment with staleness, confidence, explanation

### README.md headline
> **DemoDrift** — Find stale product screenshots on your marketing site.

### Technical notes
- Screenshot classification (product screenshot vs other image) is the hardest part. Use vision model with prompt: "Is this image a screenshot of a software product UI? Or is it a stock photo, logo, icon, illustration, or diagram?"
- Product area matching: when checking freshness, the user should hint which product area the screenshot shows. In `audit_page_assets`, infer this from surrounding text on the marketing page.
- Side-by-side output: the report should include both the marketing screenshot URL and a base64 of the current product state for easy visual comparison.

---

## MCP Server #3: PlanTruth

### Tools

#### `audit_plans`
- **Description:** Check if plan names, prices, limits, and features are consistent across surfaces
- **Input schema:**
  ```json
  {
    "pricing_url": { "type": "string" },
    "help_urls": { "type": "array", "items": { "type": "string" } },
    "stripe_key": { "type": "string", "description": "Optional Stripe secret key (read-only). If provided, billing data is used as source of truth." }
  }
  ```
- **Processing:**
  1. Crawl pricing page → extract plan data (names, prices, limits, features per plan)
  2. Crawl help URLs → extract plan references
  3. If Stripe key provided: read products/prices from Stripe API
  4. Build a plan-by-plan matrix: rows = data points (name, price, seat limit, etc.), columns = surfaces
  5. Flag mismatches
- **Output:** `{ plans: PlanData[][], conflicts: PlanConflict[] }`

#### `compare_plan`
- **Description:** Drill into one plan's consistency
- **Input schema:**
  ```json
  {
    "plan_name": { "type": "string" },
    "pricing_url": { "type": "string" },
    "help_urls": { "type": "array", "items": { "type": "string" } }
  }
  ```
- **Output:** Single plan's data from all surfaces + conflicts

### Stripe integration
- Use `stripe` npm package
- Read-only operations only: `stripe.products.list()`, `stripe.prices.list()`
- Extract: product name, price amount, currency, interval, metadata (often contains limits/features)
- Stripe is treated as the billing source of truth

### README.md headline
> **PlanTruth** — Check if your pricing page, help docs, and billing system agree on what each plan includes.

---

## MCP Server #4: SupportTruth

### Tools

#### `audit_helpcenter`
- **Description:** Scan a help center for articles that don't match current product reality
- **Input schema:**
  ```json
  {
    "helpcenter_url": { "type": "string" },
    "pricing_url": { "type": "string", "description": "Optional. Used to check plan name/price references." },
    "product_url": { "type": "string", "description": "Optional. Used to verify feature/UI references." },
    "max_articles": { "type": "number", "default": 50, "description": "Max articles to scan" }
  }
  ```
- **Processing:**
  1. Crawl help center → discover article URLs (follow sitemap or crawl navigation)
  2. For each article: extract claims about product behavior, pricing, features
  3. Compare against pricing page and/or product URL
  4. Flag mismatches per article
  5. Estimate article traffic (based on link depth, navigation prominence)
  6. Rank by traffic × severity
- **Output:** `ArticleAudit[]` sorted by priority

#### `check_article`
- **Description:** Check a single help article for accuracy
- **Input schema:**
  ```json
  {
    "article_url": { "type": "string" },
    "pricing_url": { "type": "string" },
    "product_url": { "type": "string" }
  }
  ```
- **Output:** Single `ArticleAudit`

#### `prioritize_updates`
- **Description:** Get the top N articles to update first
- **Input schema:**
  ```json
  {
    "helpcenter_url": { "type": "string" },
    "pricing_url": { "type": "string" },
    "top_n": { "type": "number", "default": 10 }
  }
  ```
- **Output:** Top N `ArticleAudit[]` ranked by urgency

### Help center crawling
- Start from the help center root URL
- Discover articles via: sitemap.xml, navigation links, category pages
- Respect robots.txt
- Limit crawl depth and article count to avoid overwhelming the target

### README.md headline
> **SupportTruth** — Find help articles that don't match your current product, pricing, or policies.

---

## Agent Skills

Skills are prompt templates + tool chain definitions, not MCP servers. They run inside an agent (Claude Code, Claude chat, etc.) and orchestrate the MCP tools above.

### Skill: ExpectationGap (`skills/expectation-gap/SKILL.md`)

**Purpose:** Compare what a landing page promises against the actual signup/first-run experience.

**Steps the agent should follow:**
1. Crawl the landing page URL using LaunchLint's `extract_claims` tool
2. Filter for claims that set user expectations: time estimates ("get started in 60 seconds"), effort claims ("no code required"), outcome promises ("see your first insight in 5 minutes")
3. Use Playwright to walk the signup flow from the product URL — record each step, time elapsed, and actions required
4. Compare promises against observed experience
5. Produce a gap report: each promise, what was observed, match/mismatch

**Input:** Landing page URL + product signup URL
**Output:** Markdown report listing each promise and whether the real experience matches

### Skill: ProofGraph (`skills/proof-graph/SKILL.md`)

**Purpose:** Map every marketing claim to its supporting evidence and score proof strength.

**Steps the agent should follow:**
1. Crawl the marketing page using LaunchLint's `extract_claims` tool
2. For each claim, search the same site for supporting evidence: case studies, data citations, testimonials, certifications, customer logos, benchmark results
3. Score each claim's proof on: freshness (when was proof produced), proximity (how closely does proof relate to the claim), specificity (exact claim vs general area), independence (first-party vs third-party)
4. Produce a claim-to-proof map

**Input:** Marketing page URL
**Output:** JSON/Markdown map of claims → proof elements with scores

---

## LLM Configuration

All LLM calls should be configurable. Default to Anthropic Claude Sonnet via `@anthropic-ai/sdk`.

Environment variables:
```
TRUTH_LLM_PROVIDER=anthropic    # or "openai"
TRUTH_LLM_MODEL=claude-sonnet-4-20250514
ANTHROPIC_API_KEY=sk-ant-...
# or
OPENAI_API_KEY=sk-...
```

The core should expose a unified LLM interface that tools call without knowing the provider:
```typescript
export async function llm(prompt: string, options?: { json?: boolean }): Promise<string>
export async function llmVision(prompt: string, images: Buffer[]): Promise<string>
```

---

## Build Order

| Week | Package | What it builds in core | New dependency |
|------|---------|----------------------|----------------|
| 1-2 | `core` + `mcp-server-launchlint` | crawler, claim-extractor, comparator, entity-resolver, severity-scorer, report-generator | Playwright, Anthropic SDK, MCP SDK |
| 3-4 | `mcp-server-demodrift` | visual-comparator | (vision model, already in Anthropic SDK) |
| 5-6 | `mcp-server-plantruth` | (plan data extractor — new file in plantruth, not core) | stripe |
| 7-8 | `mcp-server-supporttruth` | (article discovery crawler — extends core crawler) | — |
| 9-10 | skills | — | — |

---

## How Each MCP Server Starts

All servers use stdio transport. Example `index.ts`:

```typescript
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { registerTools } from "./tools.js";

const server = new McpServer({
  name: "launchlint",
  version: "0.1.0",
});

registerTools(server);

const transport = new StdioServerTransport();
await server.connect(transport);
```

Each `tools.ts` registers tools on the server instance using `server.tool(name, schema, handler)`.

---

## Testing Strategy

- Unit tests for core modules (claim extraction, comparison, entity resolution) using Vitest
- Integration tests for each MCP server using MCP client SDK
- Fixture-based tests: store example page HTML in `__fixtures__/` and test extraction/comparison against known outputs
- No external API calls in tests — mock LLM responses

---

## What NOT to Build

- No web UI, no dashboard
- No database, no persistence (stateless tools)
- No authentication, no user accounts
- No billing, no usage tracking
- No Docker (just `npx`)
- No CI/CD (add later when there are contributors)
- No SSE transport (stdio only for V1)
