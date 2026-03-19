# PlanTruth

Check if your pricing page, help docs, and billing system agree on what each plan includes.

## Problem

You changed your Pro plan from 10 seats to 15 seats last month. The billing system is updated. The pricing page is updated. The help article "Understanding Your Plan" still says 10. The API docs still say the old rate limit. The in-app plan selector shows the old price.

Nobody owns "make sure all surfaces agree about plans." So they don't.

## Who this is for

- Product ops managers responsible for pricing consistency
- Founders who just changed pricing and want to verify nothing was missed
- Support leads investigating why customers report wrong plan information

## Quickstart

```bash
npx mcp-server-plantruth
```

```json
{
  "mcpServers": {
    "plantruth": {
      "command": "npx",
      "args": ["mcp-server-plantruth"],
      "env": {
        "ANTHROPIC_API_KEY": "sk-ant-...",
        "STRIPE_SECRET_KEY": "sk_live_..."
      }
    }
  }
}
```

Then ask your agent:

> "Check if our plan details are consistent: pricing page is https://acme.com/pricing, help docs are https://help.acme.com/plans"

Or with Stripe:

> "Compare our Stripe plans against our pricing page at https://acme.com/pricing"

## Example

**Input:** Pricing page URL + help docs URL + optional Stripe key.

**Output:**
```json
{
  "conflicts": [
    {
      "planName": "Pro",
      "field": "seat-limit",
      "severity": "critical",
      "values": [
        { "source": "pricing-page", "value": "15 seats" },
        { "source": "help-docs", "value": "10 seats" },
        { "source": "stripe", "value": "15 (metadata: max_seats)" }
      ],
      "explanation": "Help docs still show old seat limit. Pricing page and Stripe agree on 15."
    }
  ]
}
```

## MCP Tools

| Tool | Description | Input |
|------|-------------|-------|
| `audit_plans` | Cross-reference plan data across all surfaces | `{ pricing_url, help_urls[], stripe_key? }` |
| `compare_plan` | Drill into one plan | `{ plan_name, pricing_url, help_urls[] }` |

## What this is NOT

- **Not pricing strategy software.** Paddle/Price Intelligently optimizes what you should charge. PlanTruth checks if what you say you charge is consistent everywhere.
- **Not billing infrastructure.** Stripe handles billing. PlanTruth checks if your pricing page matches what Stripe enforces.
- **Not a feature flag tool.** LaunchDarkly controls who can access what. PlanTruth checks if the descriptions of access match reality.

## Current Limitations

- Pricing page extraction depends on page structure (works best on standard pricing tables/grids)
- Stripe integration is read-only and requires a secret key with product/price read permissions
- Does not check in-app plan selectors in v0.1
- Does not handle multi-currency pricing pages in v0.1
- Plan name matching uses fuzzy matching — may need manual confirmation on ambiguous names

## Roadmap

See [docs/vision.md](docs/vision.md).
