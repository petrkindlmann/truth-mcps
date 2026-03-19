# SupportTruth

Find help articles that don't match your current product, pricing, or policies.

## Problem

Your product got a redesign. Your help center has 340 articles. 47 of them reference the old plan name. 12 have screenshots of the old UI. 3 describe a feature workflow that was completely rebuilt. Your 5th highest-traffic article describes an export button that no longer exists in that location.

Every KB management guide says "do quarterly audits." In practice, a human skimming 340 articles for accuracy takes 40+ hours and catches maybe 60% of issues.

## Who this is for

- Support ops managers responsible for help center accuracy
- Support team leads tired of escalations caused by wrong documentation
- Product managers who want to know which help articles break after a release

## Quickstart

```bash
npx mcp-server-supporttruth
```

```json
{
  "mcpServers": {
    "supporttruth": {
      "command": "npx",
      "args": ["mcp-server-supporttruth"],
      "env": {
        "ANTHROPIC_API_KEY": "sk-ant-..."
      }
    }
  }
}
```

Then ask your agent:

> "Check which help articles at https://help.acme.com are outdated. Our pricing page is https://acme.com/pricing"

## Example

**Input:** Help center URL + pricing page URL.

**Output:**
```json
{
  "articlesScanned": 48,
  "articlesWithIssues": 12,
  "topPriority": [
    {
      "url": "https://help.acme.com/articles/export-data",
      "title": "How to Export Your Data",
      "estimatedTraffic": "high",
      "overallSeverity": "critical",
      "issues": [
        {
          "type": "removed-feature",
          "severity": "critical",
          "articleSays": "Click the Export button in the top-right corner of the Dashboard",
          "currentTruth": "Export was moved to Settings > Data Management in the March 2026 redesign",
          "detail": "The article describes a UI location that no longer exists"
        }
      ]
    }
  ]
}
```

## MCP Tools

| Tool | Description | Input |
|------|-------------|-------|
| `audit_helpcenter` | Scan a help center for outdated articles | `{ helpcenter_url, pricing_url?, product_url?, max_articles? }` |
| `check_article` | Check one article for accuracy | `{ article_url, pricing_url?, product_url? }` |
| `prioritize_updates` | Get the top N articles to fix first | `{ helpcenter_url, pricing_url?, top_n? }` |

## What this is NOT

- **Not docs QA.** Vale and Acrolinx check grammar, tone, and style. SupportTruth checks whether the content is still factually accurate.
- **Not KB analytics.** Document360 and KnowledgeOwl measure article traffic and helpfulness ratings. SupportTruth checks whether articles match the current product.
- **Not a chatbot.** It doesn't answer customer questions. It finds which articles would give wrong answers.
- **Not a content creation tool.** It finds problems. Your team writes the fixes.

## Current Limitations

- Crawls help center via URL discovery (sitemap, navigation links). May miss deeply nested articles.
- Max 50 articles per run in v0.1 (LLM cost management)
- Does not access Zendesk/Intercom APIs directly in v0.1 (crawls the public help center)
- Product URL comparison is best-effort — can check pricing references but not all product flows
- Traffic estimation is heuristic (based on link depth and navigation prominence)

## Roadmap

See [docs/vision.md](docs/vision.md).
