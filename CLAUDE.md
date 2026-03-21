# CLAUDE.md

Instructions for Claude Code working in this repository.

## What this is

A TypeScript monorepo of 4 MCP servers and 2 agent skills that audit consistency across SaaS customer-facing surfaces.

## Repository structure

```
truth-mcps/
├── packages/
│   ├── core/                    # Shared engine (14 modules, not published)
│   ├── mcp-server-launchlint/   # Cross-surface claim consistency
│   ├── mcp-server-demodrift/    # Stale product screenshot detection
│   ├── mcp-server-plantruth/    # Plan/pricing consistency + Stripe
│   └── mcp-server-supporttruth/ # Help center article accuracy
├── skills/
│   ├── expectation-gap/         # Landing page vs signup flow
│   └── proof-graph/             # Marketing claim evidence mapping
├── scripts/
│   └── bundle.js                # esbuild bundler (inlines core into servers)
├── docs/                        # Architecture, packaging, portfolio, naming
│   ├── launch/                  # Launch plan and content briefs
│   └── archive/                 # Superseded docs (BUILDSPEC, AUDIT)
└── .github/workflows/ci.yml    # GitHub Actions CI
```

## Commands

```bash
pnpm install                    # Install dependencies
npx playwright install chromium # Install browser (first time only)
pnpm run build                  # Build core (tsc) + bundle servers (esbuild)
pnpm run test                   # Run all tests (159 tests / 12 files)
```

## Build system

Core is compiled with `tsc`, then each MCP server is bundled with esbuild into a single file that inlines `@truth-mcps/core`. External deps (playwright, anthropic SDK, MCP SDK, zod) are not bundled.

The bundle script is `scripts/bundle.js`. Adding a new server requires adding it to the `servers` array in that file.

## Key architectural decisions

- **Deterministic-then-LLM comparison**: normalizer handles trivial equivalences (prices, units, numbers), LLM handles semantic judgment
- **Cluster-level reconciliation**: one LLM call per topic cluster, not O(n²) pairwise
- **Global topic normalization**: after extraction, one LLM call sees ALL claims and assigns canonical topics
- **Entity resolution**: union-find with batched LLM fallback (20 pairs per batch)
- **Singleton Playwright browser**: one browser instance shared across all crawls, with mutex for concurrent access
- **Contradiction vs coverage-gap**: conflicts are typed — contradictions are actionable, coverage gaps are informational

## Environment variables

```bash
ANTHROPIC_API_KEY               # Required (or OPENAI_API_KEY with TRUTH_LLM_PROVIDER=openai)
TRUTH_LLM_PROVIDER=anthropic    # "anthropic" or "openai"
TRUTH_LLM_MODEL                 # Default: claude-sonnet-4-20250514
TRUTH_LLM_CONCURRENCY=5         # Max concurrent LLM calls
TRUTH_CRAWL_TIMEOUT_MS=30000    # Page load timeout
TRUTH_USER_AGENT                # Custom User-Agent for Playwright
TRUTH_LOG_LEVEL=warn            # debug | info | warn | error | silent
STRIPE_SECRET_KEY               # Optional, for PlanTruth billing comparison
```

## Testing

Tests are in `packages/core/src/__tests__/`. All use Vitest. LLM-dependent tests use `vi.mock("../llm.js")` to mock the LLM module.

To add a new test: create a `.test.ts` file in `__tests__/`, import from `../module.js` (ESM .js extensions required).

## Security

- All URLs pass through `validateUrlForFetch` before Playwright navigation or fetch (blocks private IPs, localhost, IPv6 private ranges)
- All LLM prompts wrap user content in XML data tags with injection warnings
- All LLM calls have 60s AbortSignal timeouts
- Stripe key read from env var, never from tool arguments
- Image fetches have 10s timeout + 10MB size limit

## Code conventions

- ESM (`"type": "module"`) throughout
- Strict TypeScript
- All imports use `.js` extensions
- Zod for all LLM response validation
- Structured JSON logging to stderr (stdout reserved for MCP stdio transport)
- No `console.log` — use `logger.debug/info/warn/error` from `logger.ts`
