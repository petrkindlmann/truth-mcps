# PlanTruth — Concept

## What it does

PlanTruth reads plan information from multiple surfaces — the pricing page, help docs, and optionally the Stripe billing catalog — and produces a plan-by-plan consistency matrix. For each plan, it shows what every surface says about the name, price, limits, and included features, and flags where they disagree.

## Why it exists

Pricing is the highest-stakes content a SaaS company publishes. A wrong number on the pricing page causes refund requests. A wrong limit in the help docs causes support tickets at the upgrade boundary. A discrepancy between the pricing page and billing system causes churn.

The problem compounds because plan information lives in at least 4 places:

1. **Billing provider** (Stripe, Recurly, Chargebee) — the financial truth of what customers are charged
2. **Feature flag system** (LaunchDarkly, Statsig) — the entitlement truth of what customers can access
3. **Pricing page** — what prospects see before buying
4. **Help docs** — what customers reference after buying
5. **In-app plan selector** — what users see when upgrading
6. **API docs** — what developers see when hitting rate limits
7. **Sales decks** — what enterprise prospects are told

These surfaces are updated by different people at different times. After a pricing change, someone updates Stripe and the pricing page. The help article about "Understanding Your Plan" gets missed. The API docs still show the old rate limit. Three months later, support is handling 40+ tickets/week about plan confusion.

Google Merchant Center enforces price consistency for e-commerce (your product feed must match your landing page or your listing gets suspended). No equivalent exists for SaaS plan information. PlanTruth is that enforcer.

## How it works

### Step 1: Extract plan data from pricing page

Crawl the pricing page with Playwright. Extract the plan comparison structure: plan names, prices, billing periods, and feature/limit rows. This is the hardest extraction step because pricing pages have diverse layouts:
- Tabbed plan selectors (click to switch between monthly/annual)
- Feature comparison tables (rows of checkmarks)
- Card-based layouts (one card per plan)
- Toggle-based pricing (monthly/annual switch)

The extractor uses an LLM to parse the visual structure into a normalized plan data format:

```
Plan: Pro
Price: $49/mo (or $39/mo billed annually)
Limits: { seats: 15, api_calls: 10000, storage: "50GB" }
Features: ["Advanced analytics", "Custom domains", "Priority support"]
```

### Step 2: Extract plan references from help docs

Crawl each provided help doc URL. Extract every mention of plan names, prices, limits, and feature availability. These are often scattered through prose paragraphs, not structured tables:

> "If you're on the Professional plan, you can invite up to 10 team members..."

The extractor identifies these as plan claims and normalizes them to the same format.

### Step 3: Read billing data from Stripe (optional)

If a Stripe secret key is provided (read-only), PlanTruth calls:
- `stripe.products.list()` — product names and metadata
- `stripe.prices.list()` — price amounts, currencies, intervals

Stripe product metadata often contains plan limits (stored as key-value pairs by the engineering team). PlanTruth reads these as the billing source of truth.

### Step 4: Resolve plan names

"Pro" on the pricing page might be "Professional" in help docs and "pro_monthly" in Stripe. The entity resolver matches these using:
- String similarity (Levenshtein distance)
- Price matching (same price = likely same plan)
- LLM-assisted disambiguation when ambiguous

### Step 5: Build matrix and flag conflicts

For each plan, build a matrix: rows are data points (name, price, seat limit, API limit, storage, each feature), columns are surfaces. Highlight cells where values disagree.

Severity scoring:
- **Critical:** Price mismatch (any surface shows a different price), hard limit mismatch (seat count, API calls, storage)
- **Warning:** Plan name inconsistency, feature listed on one surface but not another
- **Info:** Formatting differences ("$49/mo" vs "$49 per month"), feature wording differences

### Step 6: Report

Output includes:
- The full plan matrix (every data point from every surface)
- List of conflicts with severity, exact values from each source, and explanation
- Stripe is marked as "billing truth" when present, so recommendations say "update help docs to match Stripe" rather than just "these disagree"

## Source of truth hierarchy

When Stripe is connected:
1. **Stripe** = financial truth (what the customer is actually charged)
2. **Pricing page** = prospect-facing truth (what people see before buying)
3. **Help docs** = customer-facing truth (what people reference after buying)

When Stripe is NOT connected:
- No single source of truth. PlanTruth just shows where surfaces disagree and lets the user decide which is right.

Feature flag integration (LaunchDarkly, Statsig) is out of scope for MVP but would add entitlement truth — what the customer can actually access, regardless of what surfaces say.

## Who uses it and when

**Primary buyer: Product Ops / Head of Product.** Trigger: just changed pricing, about to change pricing, or quarterly pricing review. Uses it to verify all surfaces match.

**Secondary buyer: Founder / CFO.** Trigger: customer complaint about pricing discrepancy, or preparing for board meeting where pricing is discussed.

**Tertiary buyer: Support Lead.** Trigger: spike in "pricing confusion" tickets. Uses it to identify which surfaces are wrong.

**Frequency:** Monthly for monitoring between changes. Intensive around pricing changes (which happen 1-4x per year at most SaaS companies).

## Technical challenges

1. **Pricing page structure diversity.** Every SaaS pricing page is different. Tabbed plans, feature grids, toggles, sliders, card layouts. The extractor must handle all of these.

2. **Interactive elements.** Many pricing pages require clicking a toggle to see annual vs. monthly prices, or expanding a "See all features" section. Playwright must interact with these elements.

3. **Plan name matching across surfaces.** "Pro" = "Professional" is easy. "Growth" = "Business" requires LLM judgment. "Starter" in Stripe that maps to "Free" on the pricing page requires price-based matching.

4. **Stripe metadata quality.** Some companies store detailed plan limits in Stripe metadata. Others store nothing. PlanTruth must work with both.

5. **Prose extraction from help docs.** Help articles describe plan features in narrative paragraphs, not structured tables. Extracting "the Pro plan includes up to 10 seats" from a paragraph about team management is harder than reading a pricing table.

## UX challenges

1. **Plan matrix size.** A company with 4 plans and 15 data points per plan across 3 surfaces = 180 cells. The matrix must be filterable (show only conflicts) and sortable (by severity).

2. **Ambiguous matches.** When plan name matching is uncertain, the tool must surface this rather than silently guessing wrong.

3. **Stripe key trust barrier.** Providing a billing API key is a trust decision. The tool must clearly communicate it's read-only and what data is accessed.

## Risks

- **Product risk:** Pricing page extraction is fragile. If it misreads the pricing table, the entire report is wrong.
- **Technical risk:** Stripe metadata varies wildly. Some companies will have clean metadata; others will have nothing useful.
- **Adoption risk:** Pricing changes are infrequent. Retention between changes depends on monitoring value.
- **Trust risk:** A wrong price in the report is worse than no report. Accuracy bar is very high for pricing data.
- **Legal/privacy risk:** Stripe key access requires trust. The tool must never write to Stripe.

## Acceptance criteria for MVP

1. Extracts plan names, prices, and at least 3 limits/features from a standard pricing page
2. Extracts plan references from at least 2 help doc URLs
3. Reads products and prices from Stripe API when key is provided
4. Matches plans across surfaces using name similarity and price matching
5. Produces a plan-by-plan matrix showing data from all surfaces
6. Flags mismatches with severity classification
7. Handles pricing pages with monthly/annual toggle
8. Report distinguishes "surfaces disagree" from "surface vs Stripe disagree"
9. JSON output matches the PlanConflict schema
10. Works without Stripe (just compares surfaces against each other)

## What it does NOT do

- Does not recommend pricing strategy or optimal price points
- Does not manage billing or modify Stripe in any way
- Does not check feature flag systems for entitlement truth
- Does not crawl in-app plan selectors
- Does not handle multi-currency pricing pages (v0.1)
- Does not track pricing changes over time
- Does not scan sales decks or proposals
