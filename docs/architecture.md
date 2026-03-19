# Shared Architecture

## Core engine (`packages/core/`)

Internal package. Not published. All 4 MCPs depend on it.

### Modules

| Module | What it does | Used by |
|--------|-------------|---------|
| `crawler.ts` | Playwright-based page crawling with JS rendering | All |
| `claim-extractor.ts` | LLM-powered extraction of verifiable claims from page text | All |
| `comparator.ts` | Semantic comparison of claims (consistent / contradictory / vaguer) | All |
| `entity-resolver.ts` | Fuzzy matching of names across surfaces ("Pro" = "Professional") | LaunchLint, PlanTruth, SupportTruth |
| `severity-scorer.ts` | Score issues by type and surface importance | All |
| `report-generator.ts` | JSON and Markdown output formatting | All |
| `visual-comparator.ts` | Vision model comparison of screenshots | DemoDrift |
| `llm.ts` | Unified LLM interface (Anthropic/OpenAI) | All |
| `types.ts` | Shared TypeScript types | All |

### Data flow

```
URL(s) → crawler → raw text/html
                  → claim-extractor → Claim[]
                  → entity-resolver → normalized Claim[]
                  → comparator → Conflict[]
                  → severity-scorer → scored Conflict[]
                  → report-generator → JSON/Markdown
```

### Key types

```typescript
Surface    { url, type, title, crawledAt, rawText }
Claim      { id, surfaceUrl, text, topic, type, confidence }
Conflict   { id, topic, claims[], severity, explanation, recommendation }
```

### LLM usage

- `claim-extractor`: sends page text, asks for structured claim extraction
- `comparator`: sends two claims, asks for consistency classification
- `visual-comparator`: sends two images, asks for staleness assessment
- All LLM calls use structured output (JSON mode) with Zod validation

### Config

```
TRUTH_LLM_PROVIDER=anthropic    # or "openai"
TRUTH_LLM_MODEL=claude-sonnet-4-20250514
ANTHROPIC_API_KEY=sk-ant-...
```
