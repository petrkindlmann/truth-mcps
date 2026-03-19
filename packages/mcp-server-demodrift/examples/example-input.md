# Example: DemoDrift tool call

## Prompt to your agent

> Check if the product screenshots on our marketing site are still accurate.
> Marketing site: https://acme.com
> Live product: https://app.acme.com

## MCP tool call

```json
{
  "tool": "audit_page_assets",
  "arguments": {
    "marketing_url": "https://acme.com",
    "product_url": "https://app.acme.com"
  }
}
```

## What happens

1. DemoDrift crawls the marketing page and finds 14 images
2. Classifies each image: 9 are product screenshots, 5 are stock photos/logos/icons
3. Takes a screenshot of the current live product
4. Compares each of the 9 product screenshots against the current state
5. Returns staleness assessment: 8 current, 4 likely stale, 2 definitely stale

## Single screenshot check

```json
{
  "tool": "check_freshness",
  "arguments": {
    "screenshot_url": "https://acme.com/images/dashboard-hero.png",
    "product_url": "https://app.acme.com",
    "product_area": "dashboard"
  }
}
```
