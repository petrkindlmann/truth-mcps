# Example: LaunchLint tool call

## Prompt to your agent

> Lint these three pages for consistency:
> - https://acme.com/pricing
> - https://help.acme.com/billing-and-plans
> - https://acme.com/changelog

## MCP tool call

```json
{
  "tool": "lint_launch",
  "arguments": {
    "urls": [
      "https://acme.com/pricing",
      "https://help.acme.com/billing-and-plans",
      "https://acme.com/changelog"
    ],
    "focus": "all"
  }
}
```

## What happens

1. LaunchLint crawls all 3 pages
2. Extracts 34 claims across the 3 surfaces
3. Groups claims by topic (plan names, prices, limits, features, dates)
4. Finds 4 conflicts
5. Returns a structured report
