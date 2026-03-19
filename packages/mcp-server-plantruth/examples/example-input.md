# Example: PlanTruth tool calls

## Basic audit (no Stripe)

### Prompt

> Check if our plan details are consistent across our pricing page and help docs.
> Pricing: https://acme.com/pricing
> Help docs: https://help.acme.com/plans, https://help.acme.com/billing-faq

### MCP tool call

```json
{
  "tool": "audit_plans",
  "arguments": {
    "pricing_url": "https://acme.com/pricing",
    "help_urls": [
      "https://help.acme.com/plans",
      "https://help.acme.com/billing-faq"
    ]
  }
}
```

### What happens

1. Crawls the pricing page, extracts plan table (Free, Pro, Enterprise)
2. Crawls both help docs, extracts any references to plan names, prices, limits
3. Builds a plan matrix: what each surface says about each plan
4. Flags mismatches (seat limit, price, feature list differences)

---

## Audit with Stripe

### Prompt

> Compare our Stripe billing data against our pricing page and docs.

### MCP tool call

```json
{
  "tool": "audit_plans",
  "arguments": {
    "pricing_url": "https://acme.com/pricing",
    "help_urls": ["https://help.acme.com/plans"],
    "stripe_key": "sk_live_..."
  }
}
```

### What happens

Same as above, plus:
3. Reads Stripe products and prices via API
4. Treats Stripe as billing source of truth
5. If pricing page says $49 and Stripe says $49 but help docs say $29 → "Help docs are wrong, Stripe and pricing page agree"

---

## Single plan drill-down

### MCP tool call

```json
{
  "tool": "compare_plan",
  "arguments": {
    "plan_name": "Pro",
    "pricing_url": "https://acme.com/pricing",
    "help_urls": ["https://help.acme.com/plans"]
  }
}
```
