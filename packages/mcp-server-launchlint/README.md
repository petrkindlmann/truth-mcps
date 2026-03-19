# LaunchLint

Find inconsistencies across your pricing page, docs, and changelog before your customers do.

## Problem

You launch a feature. Your pricing page says "10 team members." Your help docs say "up to 15." Your changelog says "unlimited for Pro." Your billing system enforces 10.

Nobody checks this. Not QA (they test code), not docs (they check grammar), not PMM (they wrote the copy but didn't cross-reference). So customers find it first.

## Who this is for

- Product marketers preparing a launch
- Founders shipping without a PMM
- Support leads tired of "your website says X but the product does Y" tickets

## Quickstart

```bash
# install
npx mcp-server-launchlint

# or add to your MCP config
{
  "mcpServers": {
    "launchlint": {
      "command": "npx",
      "args": ["mcp-server-launchlint"],
      "env": {
        "ANTHROPIC_API_KEY": "sk-ant-..."
      }
    }
  }
}
```

Then ask your agent:

> "Lint these pages for consistency: https://acme.com/pricing, https://acme.com/docs/billing, https://acme.com/changelog"

## Example

**Input:** 3 URLs — a pricing page, help docs, and a changelog.

**Output:**
```json
{
  "summary": {
    "surfacesScanned": 3,
    "claimsExtracted": 34,
    "conflictsFound": 4,
    "critical": 2,
    "warning": 1,
    "info": 1
  },
  "conflicts": [
    {
      "topic": "pro-plan-seat-limit",
      "severity": "critical",
      "claims": [
        { "surface": "pricing page", "text": "Up to 10 team members" },
        { "surface": "help docs", "text": "supports up to 15 collaborators" }
      ],
      "explanation": "Pricing page and help docs disagree on Pro plan seat limit (10 vs 15).",
      "recommendation": "Update help docs to match pricing page, or verify the actual limit in your billing system."
    }
  ]
}
```

## MCP Tools

| Tool | Description | Input |
|------|-------------|-------|
| `lint_launch` | Audit consistency across 2-10 URLs | `{ urls: string[], focus?: "all" \| "pricing" \| "features" \| "dates" }` |
| `compare_surfaces` | Compare two specific URLs | `{ url_a: string, url_b: string }` |
| `extract_claims` | Extract verifiable claims from one URL | `{ url: string }` |
| `compare_claims` | Compare old vs new version of a page | `{ before_url: string, after_url: string }` |

## What this is NOT

- **Not a launch checklist.** It doesn't check if you have a blog post or social media scheduled. It checks whether the things you already published agree with each other.
- **Not visual regression.** Percy checks pixels. LaunchLint checks whether your pricing page and help docs say the same seat limit.
- **Not docs linting.** Vale checks grammar and tone. LaunchLint checks whether your docs match your pricing page.
- **Not a website audit.** Lighthouse checks performance and accessibility. LaunchLint checks cross-surface claim consistency.

## Current Limitations

- Requires an LLM API key (Anthropic or OpenAI) for claim extraction
- Pages that require login are not supported in v0.1
- Processing time scales with page count (~30s per page)
- False positive rate is not yet benchmarked
- No scheduled/recurring audits (run manually or via CI)

## Roadmap

See [docs/vision.md](docs/vision.md).
