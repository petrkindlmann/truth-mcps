# Shared Architecture

## Core engine (`packages/core/`)

Internal package. Not published separately — bundled into each MCP server via esbuild.

### Modules (14)

| Module | What it does | Used by |
|--------|-------------|---------|
| `types.ts` | Shared TypeScript types (Surface, Claim, Conflict, AuditReport, etc.) | All |
| `llm.ts` | Unified LLM interface (Anthropic/OpenAI) with retry, timeout, concurrency limiter | All |
| `crawler.ts` | Playwright-based page crawling with SSRF protection and stateful expansion (toggles, accordions) | All |
| `claim-extractor.ts` | LLM-powered extraction of verifiable claims with provenance (subject, speaker, temporal context, qualifiers) | All |
| `comparator.ts` | Cluster-level conflict detection: deterministic rules first, LLM second. Separates contradictions from coverage gaps. | All |
| `entity-resolver.ts` | Union-find entity resolution with LLM fallback for semantic topic matching | LaunchLint, PlanTruth, SupportTruth |
| `severity-scorer.ts` | Surface authority model (pricing > app > docs > helpcenter > changelog > marketing) | All |
| `report-generator.ts` | JSON and Markdown output with Markdown character escaping | All |
| `visual-comparator.ts` | Vision model comparison of screenshots with SSRF/timeout/size protection | DemoDrift |
| `normalizer.ts` | Deterministic pre-normalization: prices, numbers, units, plan names, topics | All |
| `topic-normalizer.ts` | Global cross-surface topic normalization via LLM (sees all claims before assigning canonical topics) | LaunchLint |
| `utils.ts` | SSRF validation (IPv4 + IPv6 private ranges), JSON extraction from LLM responses, ID generation | All |
| `logger.ts` | Structured JSON logger to stderr with configurable log level (TRUTH_LOG_LEVEL) | All |
| `config.ts` | Runtime configuration from env vars (crawl timeout, User-Agent, LLM concurrency) | All |

### Data flow

```
URL(s) → crawler (Playwright, SSRF-validated, stateful expansion)
       → claim-extractor (LLM, provenance fields, prompt injection protection)
       → topic-normalizer (global: one LLM call sees ALL claims, assigns canonical topics)
       → normalizer (deterministic: $49/mo = $49/month, seats = users, 10K = 10000)
       → entity-resolver (string similarity + union-find + batched LLM fallback)
       → comparator (cluster-level: deterministic rules first, LLM for unresolved)
       → severity-scorer (surface authority, contradiction vs coverage-gap)
       → report-generator (JSON/Markdown, escaped)
```

### Key types

```typescript
Surface    { url, type, title, crawledAt, rawText, rawHtml, stateTexts? }
Claim      { id, surfaceUrl, text, topic, type, confidence, subject?, speaker?, temporalContext?, qualifiers?, sourceSection? }
Conflict   { id, topic, claims[], severity, kind, explanation, recommendation }
AuditReport { id, createdAt, surfaces[], claims[], conflicts[], summary }
```

### LLM usage

- `claim-extractor`: sends page text in XML data tags, asks for structured claim extraction with provenance
- `comparator`: reconciles all claims in a topic cluster in a single LLM call (not pairwise)
- `entity-resolver`: LLM fallback for ambiguous topic pairs that share tokens but fail string similarity
- `visual-comparator`: sends two images, asks for staleness assessment with optional product area hint
- All LLM calls use structured output (JSON mode) with Zod validation and retry on malformed responses
- All LLM calls have 60s timeout and concurrency limiting (default: 5 concurrent)

### Security

- SSRF protection on all URL inputs (Playwright navigation + image fetches)
  - Blocks: private IPv4 (10.x, 172.16-31.x, 192.168.x, 169.254.x), localhost, IPv6 private ranges (fc00::/7, fe80::/10, ::ffff mapped)
  - Blocks: non-http(s) protocols (file://, ftp://, etc.)
- Prompt injection protection: all user-controlled content wrapped in XML data tags with system-level instructions to treat as data only
- LLM call timeouts: 60s AbortSignal on all API calls
- Stripe key: read from env var (STRIPE_SECRET_KEY), never passed as tool argument, error messages sanitized

### Config

```bash
# LLM
TRUTH_LLM_PROVIDER=anthropic    # or "openai"
TRUTH_LLM_MODEL=claude-sonnet-4-20250514
ANTHROPIC_API_KEY=sk-ant-...
OPENAI_API_KEY=sk-...           # only if provider=openai

# Runtime
TRUTH_CRAWL_TIMEOUT_MS=30000    # page load timeout (default: 30s)
TRUTH_USER_AGENT="..."          # custom User-Agent for Playwright
TRUTH_LLM_CONCURRENCY=5         # max concurrent LLM calls (default: 5)
TRUTH_LOG_LEVEL=warn             # debug | info | warn | error | silent

# Integrations
STRIPE_SECRET_KEY=sk_live_...   # optional, for PlanTruth billing comparison
```

### Testing

147 tests across 10 test files. All LLM-dependent tests use vi.mock with injectable responses. No real API calls in tests.

### Build

Core is compiled with tsc, then bundled into each MCP server with esbuild (single-file output with core inlined, external deps like playwright/anthropic-sdk/mcp-sdk marked external).
