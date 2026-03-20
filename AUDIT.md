# Final Completion Audit — 2026-03-20

## Status: ~98% complete. Production-ready. P0+P1+P2 phases 1-4 done.

## P0 — Must fix before release ✅
- [x] SSRF: Add validateUrlForFetch to crawlSurface and captureScreenshot
- [x] LLM timeouts: Add AbortSignal.timeout(60_000) to all SDK calls
- [x] Fix billing period equivalent:true bug in comparator.ts
- [x] Fix compare_claims URL filter to use surface URLs not input URLs
- [x] Surface LLM failures in reports (don't silently return 0 conflicts)
- [x] Browser mutex for getBrowser()
- [x] Add unhandledRejection handler to all servers
- [x] Add LICENSE file
- [x] Fix normalizePrice multi-match break bug
- [x] Fetch timeout in visual-comparator.ts and demodrift

## P1 — Should fix before launch ✅
- [x] SupportTruth: require reference URL or return explicit error
- [x] DemoDrift: deduplicate base64 screenshot output (move to top level)
- [x] DemoDrift: cap max images (30)
- [x] IPv6 SSRF blocking
- [x] Prompt metadata sanitization (wrap URL/title in data tags)
- [x] Fix link depth estimation in SupportTruth
- [x] PlanTruth: aggregate feature conflicts
- [x] Remove dead resolvedPairs code in comparator
- [x] Tests for compareClaimsDeterministically, crawlSurface SSRF, normalizePrice multi-match

## P2 — Polish ✅

### Phase 1: npm publish readiness ✅
- [x] Bundle core into each server with esbuild (single-file dist)
- [x] Add "files": ["dist"] to all server package.json files
- [x] Add "description", "repository", "engines" to all package.json files
- [x] Remove workspace:* dependency (core inlined by esbuild)
- [x] Add Playwright install docs to root README
- [x] Add local development quickstart to root README
- [x] Document OpenAI and Stripe as optional dependencies

### Phase 2: Security hardening ✅
- [x] Move Stripe key from tool argument to STRIPE_SECRET_KEY env var
- [x] Sanitize Stripe error messages

### Phase 3: Correctness improvements ✅
- [x] PlanTruth: Stripe pagination for >100 products/prices
- [x] Escape Markdown special characters in report output
- [x] PlanTruth: add recommendation field to PlanConflict
- [x] SupportTruth: prioritize_updates respects max_articles param
- [x] Fix docs/packaging.md stale @truth-infra/ scope references

### Phase 4: Test hardening ✅
- [x] LLM mock infrastructure (vi.mock + helpers/mock-llm.ts)
- [x] Unit tests for extractClaims with mocked LLM (7 tests)
- [x] Unit tests for findConflicts/reconcileCluster with mocked LLM (6 tests)
- [x] Unit tests for guessSurfaceType (15 tests)
- [x] comparator deterministic rules tests (6 tests)
- [x] Total: 136 tests passing across 8 test files

## Remaining (future improvements)
- [ ] Structured logging (replace raw process.stderr.write with log levels)
- [ ] Configurable crawl timeout (currently hardcoded 30s)
- [ ] Configurable User-Agent (currently hardcoded Chrome 131 on macOS)
- [ ] Rate limiting / circuit breaker for LLM calls under concurrent load
- [ ] MCP server integration tests (1 per tool, mocked LLM, using MCP client SDK)
- [ ] resolveEntities tests with mocked LLM
- [ ] Support authenticated page crawling
- [ ] CI integration (GitHub Action)
- [ ] Scheduled/recurring audits
- [ ] MCP marketplace listings
- [ ] PromiseLedger skill (deferred per docs/portfolio.md)
