# Final Completion Audit — 2026-03-20

## Status: ~90% complete. Beta-ready. P0+P1 done. P2 polish remaining.

## P0 — Must fix before release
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

## P1 — Should fix before launch
- [x] SupportTruth: require reference URL or return explicit error
- [x] DemoDrift: deduplicate base64 screenshot output (move to top level)
- [x] DemoDrift: cap max images (30)
- [x] IPv6 SSRF blocking
- [x] Prompt metadata sanitization (wrap URL/title in data tags)
- [x] Fix link depth estimation in SupportTruth
- [x] PlanTruth: aggregate feature conflicts
- [x] Remove dead resolvedPairs code in comparator
- [x] Tests for compareClaimsDeterministically, crawlSurface SSRF, normalizePrice multi-match

## P2 — Polish (remaining roadmap)

### Phase 1: npm publish readiness (blocks `npx` install)
- [ ] Bundle core into each server with esbuild (single-file dist) — `@truth-mcps/core` is `private:true` with `workspace:*`, so servers can't install standalone
- [ ] Add `"files": ["dist"]` to all server package.json files
- [ ] Add `"description"`, `"repository"`, `"engines": { "node": ">=18" }` to all package.json files
- [ ] Add Playwright browser install step to all READMEs (`npx playwright install chromium`)
- [ ] Add local development quickstart to root README (clone → pnpm install → pnpm build)
- [ ] Document that OpenAI requires manual `npm install openai`
- [ ] Document that Stripe requires manual `npm install stripe`

### Phase 2: Security hardening
- [ ] Move Stripe key from tool argument to `STRIPE_SECRET_KEY` env var (prevents key leakage in MCP protocol messages and error logs)
- [ ] Sanitize Stripe error messages to not include key prefixes

### Phase 3: Correctness improvements
- [ ] PlanTruth: Stripe pagination for accounts with >100 products/prices (currently only first page fetched)
- [ ] Escape Markdown special characters in report output (`|`, `**`, etc. in claim text can break tables)
- [ ] PlanTruth: add `recommendation` field to `PlanConflict` (defined in spec but never implemented)
- [ ] SupportTruth: fix `prioritize_updates` to respect user's `max_articles` param (currently hardcoded to 50)

### Phase 4: Test hardening
- [ ] LLM mock infrastructure (injectable function or env-based stub for testing without API keys)
- [ ] Unit tests for `extractClaims` with mocked LLM (Zod validation, competitor filtering, stateTexts merge)
- [ ] Unit tests for `findConflicts`/`reconcileCluster` with mocked LLM (cluster flow, silent failure path)
- [ ] Unit tests for `resolveEntities` with mocked LLM (union-find, transitive merge, 20-pair cap)
- [ ] Unit tests for `guessSurfaceType` (all URL patterns)
- [ ] Integration tests for each MCP server (1 per tool, mocked LLM, using MCP client SDK)

### Phase 5: Production polish
- [ ] Structured logging (replace raw `process.stderr.write` with log levels)
- [ ] Configurable crawl timeout (currently hardcoded 30s)
- [ ] Configurable User-Agent (currently hardcoded Chrome 131 on macOS)
- [ ] Rate limiting / circuit breaker for LLM calls under concurrent load
- [ ] Fix docs/packaging.md stale `@truth-infra/` scope references

### Phase 6: Future
- [ ] Support authenticated page crawling
- [ ] CI integration (GitHub Action)
- [ ] Scheduled/recurring audits
- [ ] MCP marketplace listings
- [ ] PromiseLedger skill (deferred per docs/portfolio.md)
