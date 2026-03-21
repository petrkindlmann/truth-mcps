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
- `audit_page_assets` — Find stale product screenshots on a page (max 30 images)
- `find_screenshots` — Classify images as product screenshots vs other
- `check_freshness` — Check if a single screenshot matches current product

### PlanTruth
- `audit_plans` — Cross-reference plans across pricing page, docs, and Stripe
- `compare_plan` — Drill into one plan's consistency

### SupportTruth
- `audit_helpcenter` — Scan help center for outdated articles (requires at least one reference URL)
- `check_article` — Check a single article for accuracy
- `prioritize_updates` — Get top N articles to fix first

## Configuration

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...

# Optional: use OpenAI instead
TRUTH_LLM_PROVIDER=openai    # "anthropic" (default) or "openai"
OPENAI_API_KEY=sk-...
TRUTH_LLM_MODEL=gpt-4o       # default: claude-sonnet-4-20250514 for Anthropic

# Optional: PlanTruth Stripe integration
STRIPE_SECRET_KEY=sk_live_... # read-only, used as billing source of truth

# Optional: runtime tuning
TRUTH_CRAWL_TIMEOUT_MS=30000  # page load timeout in ms (default: 30000)
TRUTH_USER_AGENT="..."        # custom User-Agent for Playwright
TRUTH_LLM_CONCURRENCY=5       # max concurrent LLM calls (default: 5)
TRUTH_LOG_LEVEL=warn           # debug | info | warn | error | silent
```

## Optional Dependencies

Loaded dynamically — only needed if you use the features that require them:

```bash
# For OpenAI provider (instead of Anthropic)
npm install openai

# For PlanTruth Stripe integration
npm install stripe
```

## Architecture

All servers share a core engine (`packages/core`), bundled into each server via esbuild:

```
URL(s) → crawler (Playwright, stateful — expands toggles/accordions)
       → claim extractor (LLM, with provenance: subject, speaker, temporal context)
       → normalizer (deterministic: prices, units, plan names, numbers)
       → entity resolver (string similarity + union-find + LLM fallback)
       → comparator (cluster-level reconciliation, rules-first, LLM-second)
       → severity scorer (surface authority model, contradiction vs coverage-gap)
       → report generator (JSON/Markdown, escaped)
```

### Core Modules (14)

| Module | Purpose |
|--------|---------|
| `types.ts` | Shared types: Surface, Claim, Conflict, AuditReport, etc. |
| `llm.ts` | Unified LLM interface (Anthropic/OpenAI) with retry, timeout, concurrency limiter |
| `crawler.ts` | Playwright crawler with SSRF protection, stateful page expansion |
| `claim-extractor.ts` | LLM claim extraction with provenance fields, prompt injection protection |
| `comparator.ts` | Cluster-level conflict detection, deterministic rules + LLM |
| `entity-resolver.ts` | Union-find with LLM fallback for semantic topic matching |
| `severity-scorer.ts` | Surface authority model (pricing > app > docs > helpcenter > changelog) |
| `report-generator.ts` | JSON and Markdown output with Markdown escaping |
| `visual-comparator.ts` | Vision model staleness comparison with SSRF/timeout protection |
| `normalizer.ts` | Deterministic pre-normalization (prices, units, plan names, numbers) |
| `topic-normalizer.ts` | Global cross-surface topic normalization via LLM |
| `utils.ts` | SSRF validation (IPv4 + IPv6), JSON extraction, image type detection |
| `logger.ts` | Structured JSON logger to stderr, configurable log level |
| `config.ts` | Runtime config from env vars (timeout, User-Agent, concurrency) |

### Security

- SSRF protection on all Playwright navigation and image fetches (blocks private IPs, localhost, IPv6 private ranges)
- Prompt injection protection (XML data tags, system instructions)
- LLM call timeouts (60s)
- Stripe key via env var (never in tool arguments or error messages)

## Development

```bash
pnpm install
pnpm run build    # tsc + esbuild bundle
pnpm run test     # 159 tests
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

## Testing

159 tests across 12 test files:

| Test file | Tests | What it covers |
|-----------|-------|---------------|
| `normalizer.test.ts` | 50 | Price/number/unit/plan normalization, deterministic equivalence |
| `utils.test.ts` | 25 | JSON extraction, SSRF validation (IPv4 + IPv6) |
| `severity-scorer.test.ts` | 15 | Claim types, surface authority, coverage gaps |
| `crawler.test.ts` | 15 | URL classification (guessSurfaceType) |
| `report-generator.test.ts` | 12 | JSON/Markdown output, sections, sorting |
| `entity-resolver.test.ts` | 8 | Union-find, transitive closure, LLM fallback, caps |
| `claim-extractor.test.ts` | 7 | Extraction, filtering, provenance fields |
| `comparator.test.ts` | 8 | Deterministic comparison rules, multi-number limits |
| `topic-normalizer.test.ts` | 7 | Global normalization, LLM fallback, 100-claim cap |
| `comparator-integration.test.ts` | 6 | Cluster reconciliation, LLM failure handling |
| `visual-comparator.test.ts` | 3 | Buffer comparison, SSRF rejection, productArea hint |
| `logger.test.ts` | 3 | Structured output, log level filtering |

## Project Docs

- [CHANGELOG.md](CHANGELOG.md) — release history
- [TODO.md](TODO.md) — remaining work
- [CLAUDE.md](CLAUDE.md) — instructions for Claude Code
- [docs/architecture.md](docs/architecture.md) — core engine design
- [docs/packaging.md](docs/packaging.md) — distribution strategy
- [docs/portfolio.md](docs/portfolio.md) — product portfolio overview

## What this is NOT

- Not a launch checklist, visual regression tool, or docs linter
- Not a SaaS dashboard, web app, or hosted service
- Not a billing system or feature flag manager

## License

MIT
