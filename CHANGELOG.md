# Changelog

## 0.1.0 (2026-03-21)

Initial release.

### MCP Servers
- **LaunchLint** — 4 tools: `lint_launch`, `compare_surfaces`, `extract_claims`, `compare_claims`
- **DemoDrift** — 3 tools: `audit_page_assets`, `find_screenshots`, `check_freshness`
- **PlanTruth** — 2 tools: `audit_plans`, `compare_plan`
- **SupportTruth** — 3 tools: `audit_helpcenter`, `check_article`, `prioritize_updates`

### Core Engine (14 modules)
- Playwright crawler with stateful page expansion (toggles, accordions)
- LLM claim extraction with provenance fields (subject, speaker, temporal context)
- Global topic normalization (cross-surface consistency)
- Deterministic pre-normalization (prices, units, plan names, numbers)
- Entity resolution (union-find + batched LLM fallback)
- Cluster-level conflict detection (rules-first, LLM-second)
- Surface authority model for severity scoring
- Contradiction vs coverage-gap separation
- JSON and Markdown report generation with escaping
- Vision model screenshot staleness comparison
- Image media type detection from magic bytes
- Structured JSON logging with configurable level
- Runtime configuration via environment variables
- SSRF protection (IPv4 + IPv6), prompt injection protection, LLM timeouts

### Agent Skills
- **ExpectationGap** — compare landing page promises vs real signup experience
- **ProofGraph** — map marketing claims to supporting evidence

### Infrastructure
- pnpm monorepo with esbuild bundling (core inlined into each server)
- 159 tests across 12 test files
- GitHub Actions CI (build + test on push/PR)
- OpenAI provider support (optional, dynamic import)
- Stripe integration for PlanTruth (optional, dynamic import)
