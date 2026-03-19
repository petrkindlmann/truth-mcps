# PlanTruth — Spec (MVP)

## What it does

PlanTruth reads your pricing page, help docs, and optionally your Stripe account, then builds a plan-by-plan matrix showing what each surface says about each plan. It flags every mismatch: wrong price, wrong seat limit, wrong feature list, wrong plan name.

## Why it exists

After a pricing change, the billing system gets updated immediately. The pricing page gets updated the same day. The help center article "Understanding Your Plan" gets updated two weeks later, maybe. The API docs rate limit section never gets updated. The in-app plan selector gets updated in the next sprint. The sales deck gets updated when someone notices.

No tool detects this. Stripe manages billing, not messaging. Feature flag tools manage access, not descriptions. Docs tools check grammar, not whether the seat limit matches Stripe.

PlanTruth is the only tool that cross-references what surfaces say about plans against what the billing system actually enforces.

## How it works

### Step 1: Crawl pricing page

Use Playwright to render the pricing page. Extract structured plan data from the page:

- Plan names (Free, Pro, Enterprise, etc.)
- Prices per plan (monthly, annual)
- Limits per plan (seats, API calls, storage, projects, etc.)
- Feature lists per plan
- Any comparison table or feature grid

This is the hardest extraction step. Pricing pages have diverse layouts: toggle-based selectors, tabbed views, horizontal comparison tables, vertical feature grids. The LLM prompt must handle all of these.

**Extraction prompt pattern:**
"Extract all pricing plan information from this page. For each plan, return: plan name, price (monthly and annual if shown), all limits (seats, API calls, storage, etc.), and all listed features. Return as structured JSON."

### Step 2: Crawl help docs

Crawl each provided help URL. Extract any references to:
- Plan names
- Prices
- Limits
- Features described as plan-specific
- Upgrade/downgrade instructions that mention plan details

### Step 3: Read Stripe (optional)

If a Stripe secret key is provided:
- `stripe.products.list()` — get all products (plans)
- `stripe.prices.list()` — get prices per product
- Read product metadata — many companies store limits (max_seats, api_limit) in Stripe metadata fields

Stripe is treated as the billing source of truth. If Stripe says the Pro plan costs $49/mo with 15 seats, that's the canonical answer.

### Step 4: Build plan matrix

Create a matrix:
- Rows: data points (name, price, seat limit, API limit, storage, each feature)
- Columns: surfaces (pricing page, help docs, Stripe)
- Cells: what that surface says about that data point for that plan

### Step 5: Match plans across surfaces

Use entity resolver to match plan names:
- "Pro" = "Professional" = "Pro Plan" = "pro_plan"
- "Free" = "Starter" = "Basic" (only if contextually equivalent — LLM judges)
- Flag ambiguous matches for human review

### Step 6: Find mismatches

For each plan, for each data point, compare values across surfaces:
- Exact match → OK
- Numeric mismatch → critical (10 seats vs 15 seats)
- Name mismatch → warning ("Pro" vs "Growth")
- Present on one surface, absent on another → info (feature listed on pricing page but not in help docs)
- "unlimited" vs specific number → critical (likely wrong somewhere)

### Step 7: Generate report

Output the plan matrix + all conflicts with severity and recommendations.

## Inputs

| Input | Required | Description |
|-------|----------|-------------|
| `pricing_url` | Yes | URL of the pricing page |
| `help_urls` | Yes | Array of help doc URLs about plans/billing |
| `stripe_key` | No | Stripe secret key (read-only). Used as billing source of truth. |

## Outputs

### Plan matrix

```typescript
{
  plans: [{
    planName: string,
    sources: [{
      source: "pricing-page" | "help-docs" | "stripe",
      sourceUrl: string,
      price?: string,
      currency?: string,
      billingPeriod?: string,
      limits: Record<string, string>,   // { "seats": "15", "api_calls": "10000" }
      features: string[]
    }]
  }]
}
```

### Conflicts

```typescript
{
  conflicts: [{
    planName: string,
    field: string,            // "price" | "seats" | "api_calls" | "storage" | feature name
    severity: "critical" | "warning" | "info",
    values: [{
      source: string,
      sourceUrl: string,
      value: string
    }],
    explanation: string,
    recommendation: string
  }]
}
```

## Severity scoring

| Severity | Trigger |
|----------|---------|
| `critical` | Price mismatch across surfaces. Limit mismatch (10 vs 15 seats). "unlimited" vs specific number. |
| `warning` | Plan name inconsistency ("Pro" on pricing, "Professional" in docs). Feature listed on one surface but absent on another. |
| `info` | Minor wording differences ("Up to 10 team members" vs "10 seats"). Formatting differences ("$49/month" vs "$49/mo"). |

## Edge cases

- **Annual vs monthly pricing:** Extract both if shown. Compare monthly-to-monthly and annual-to-annual.
- **Plan not in Stripe:** Some plans are listed on pricing pages but don't have corresponding Stripe products (e.g., "Enterprise: Contact us"). Flag as info, not error.
- **Stripe metadata quality:** Many companies don't store limits in Stripe metadata. PlanTruth should work without it — Stripe provides price and name, surfaces provide limits.
- **Dynamic pricing pages:** Some pricing pages change based on region/cookie. Crawl the default view only.

## MVP scope

**In scope:**
- Public pricing page crawling
- Help doc claim extraction about plans
- Stripe products/prices read (optional)
- Plan name fuzzy matching
- Plan matrix with mismatch detection
- JSON + Markdown output

**Out of scope:**
- Feature flag systems (LaunchDarkly, Statsig)
- In-app plan selector crawling
- Multi-currency / regional pricing
- API docs rate limit parsing
- Sales deck scanning
- Historical tracking
- Recurly/Chargebee/Paddle integrations
