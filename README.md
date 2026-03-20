# truth-mcps

Find inconsistencies across your customer-facing surfaces — pricing pages, help docs, changelogs, and marketing sites.

A TypeScript monorepo of 4 MCP servers and 2 agent skills that audit consistency across SaaS surfaces.

## MCP Servers

| Server | What it does | Install |
|--------|-------------|---------|
| **[LaunchLint](packages/mcp-server-launchlint)** | Find where your pricing page, docs, and changelog disagree | `npx mcp-server-launchlint` |
| **[DemoDrift](packages/mcp-server-demodrift)** | Find stale product screenshots on your marketing site | `npx mcp-server-demodrift` |
| **[PlanTruth](packages/mcp-server-plantruth)** | Check if your pricing page, help docs, and Stripe agree on plans | `npx mcp-server-plantruth` |
| **[SupportTruth](packages/mcp-server-supporttruth)** | Find help articles that don't match your current product | `npx mcp-server-supporttruth` |

## Agent Skills

| Skill | What it does |
|-------|-------------|
| **[ExpectationGap](skills/expectation-gap)** | Compare landing page promises vs real signup experience |
| **[ProofGraph](skills/proof-graph)** | Map marketing claims to supporting evidence |

## Quick Start

Add any server to your MCP config:

```json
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

## Tools (12 total)

### LaunchLint
- `lint_launch` — Audit 2-10 URLs for claim consistency
- `compare_surfaces` — Compare two URLs head-to-head
- `extract_claims` — Extract verifiable claims from one URL
- `compare_claims` — Diff claims between before/after URLs

### DemoDrift
- `audit_page_assets` — Find stale product screenshots on a page
- `find_screenshots` — Classify images as product screenshots vs other
- `check_freshness` — Check if a single screenshot matches current product

### PlanTruth
- `audit_plans` — Cross-reference plans across pricing page, docs, and Stripe
- `compare_plan` — Drill into one plan's consistency

### SupportTruth
- `audit_helpcenter` — Scan help center for outdated articles
- `check_article` — Check a single article for accuracy
- `prioritize_updates` — Get top N articles to fix first

## Configuration

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Optional: use OpenAI instead
TRUTH_LLM_PROVIDER=openai
OPENAI_API_KEY=sk-...
TRUTH_LLM_MODEL=gpt-4o
```

## Optional Dependencies

These are loaded dynamically and only needed if you use the features that require them:

```bash
# For OpenAI provider (instead of Anthropic)
npm install openai

# For PlanTruth Stripe integration
npm install stripe
```

## Architecture

All servers share a core engine (`packages/core`):

```
URL(s) → crawler (Playwright, stateful)
       → claim extractor (LLM, with provenance)
       → normalizer (deterministic pre-comparison)
       → entity resolver (string similarity + LLM fallback)
       → comparator (cluster-level, rules-first)
       → severity scorer (surface authority model)
       → report generator (JSON/Markdown)
```

## Development

```bash
pnpm install
pnpm run build
pnpm run test
```

## Local Development

```bash
git clone https://github.com/petrkindlmann/truth-mcps.git
cd truth-mcps
pnpm install
npx playwright install chromium
pnpm run build
```

Then point your MCP config to the local build:
```json
{
  "mcpServers": {
    "launchlint": {
      "command": "node",
      "args": ["path/to/truth-mcps/packages/mcp-server-launchlint/dist/index.js"],
      "env": { "ANTHROPIC_API_KEY": "sk-ant-..." }
    }
  }
}
```

## What this is NOT

- Not a launch checklist, visual regression tool, or docs linter
- Not a SaaS dashboard, web app, or hosted service
- Not a billing system or feature flag manager

## License

MIT
