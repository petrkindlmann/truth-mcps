# LaunchLint — Spec (MVP)

## Inputs

- 2 to 10 public URLs
- Optional: focus filter (`all`, `pricing`, `features`, `dates`)
- Required: LLM API key (via env var)

## Processing steps

1. **Crawl** each URL with Playwright (headless, JS-rendered, networkidle wait)
2. **Extract claims** from each page via LLM — only specific, verifiable assertions (not marketing fluff)
3. **Normalize topics** — "Pro plan seat limit" and "Professional tier: collaborators" both become topic `pro-plan-seats`
4. **Group claims** by normalized topic across surfaces
5. **Compare** claims within each group — classify as consistent, contradictory, one-is-vaguer
6. **Score severity** — critical (price/limit mismatch), warning (name inconsistency), info (wording difference)
7. **Generate report** — JSON and Markdown

## Outputs

### AuditReport (JSON)

```
{
  summary: { surfacesScanned, claimsExtracted, conflictsFound, critical, warning, info }
  surfaces: [{ url, type, title, crawledAt }]
  claims: [{ id, surfaceUrl, text, topic, type, confidence }]
  conflicts: [{ id, topic, claims[], severity, explanation, recommendation }]
}
```

### Markdown report

Human-readable summary + conflict table. Suitable for terminal output or pasting into Slack.

## Claim types

| Type | Example |
|------|---------|
| `feature` | "Includes advanced analytics" |
| `limit` | "Up to 10 team members" |
| `price` | "$49/month" |
| `date` | "Available starting March 2026" |
| `policy` | "30-day money-back guarantee" |
| `commitment` | "We will add SSO support in Q2" |

## Severity scoring

| Severity | Trigger |
|----------|---------|
| `critical` | Price mismatch, limit mismatch, feature exists on one surface but denied on another |
| `warning` | Name inconsistency (Pro vs Professional), vague vs specific on same topic |
| `info` | Minor wording differences that don't change meaning |

## Issue types

- **Cross-surface conflict:** Two surfaces say different things about the same topic
- **Stale reference:** Surface mentions a date, version, or feature name that appears outdated
- **Missing coverage:** A topic is addressed on one surface but absent on another where it should appear

## MVP scope

**In scope:**
- Public URLs only (no auth)
- Text content extraction and comparison
- LLM-powered claim extraction
- JSON + Markdown output
- stdio MCP transport

**Out of scope for MVP:**
- Authenticated pages
- Image/screenshot analysis (that's DemoDrift)
- Billing API integration (that's PlanTruth)
- Scheduled/recurring runs
- Persistent storage or history
- SSE/HTTP transport
