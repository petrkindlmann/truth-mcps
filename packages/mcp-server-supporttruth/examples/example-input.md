# Example: SupportTruth tool calls

## Full help center audit

### Prompt

> Check which help articles at help.acme.com are outdated. Our pricing page is at acme.com/pricing.

### MCP tool call

```json
{
  "tool": "audit_helpcenter",
  "arguments": {
    "helpcenter_url": "https://help.acme.com",
    "pricing_url": "https://acme.com/pricing",
    "max_articles": 50
  }
}
```

### What happens

1. Discovers articles from help center (sitemap or navigation crawl)
2. Crawls up to 50 articles
3. Extracts testable claims from each (plan names, prices, feature references, UI steps)
4. Crawls pricing page for current plan/pricing data
5. Compares each article's claims against current pricing
6. Ranks articles by traffic estimate × severity
7. Returns prioritized update queue

---

## Single article check

### Prompt

> Is this help article still accurate? https://help.acme.com/articles/export-data

### MCP tool call

```json
{
  "tool": "check_article",
  "arguments": {
    "article_url": "https://help.acme.com/articles/export-data",
    "pricing_url": "https://acme.com/pricing",
    "product_url": "https://app.acme.com"
  }
}
```

---

## Get top 10 articles to fix

### MCP tool call

```json
{
  "tool": "prioritize_updates",
  "arguments": {
    "helpcenter_url": "https://help.acme.com",
    "pricing_url": "https://acme.com/pricing",
    "top_n": 10
  }
}
```
