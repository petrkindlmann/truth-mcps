# Final Completion Audit — 2026-03-20

## Status: ~70% complete. Demo-ready, not production-ready.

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

## P2 — Polish
- [ ] Bundle core for npm publish (esbuild)
- [ ] Move Stripe key to env var
- [ ] PlanTruth: Stripe pagination for >100 items
- [ ] Escape Markdown special chars in report output
- [ ] Structured logging
- [ ] Configurable timeout and User-Agent
- [ ] Add engines, description, repository to package.json files
- [ ] Playwright install docs in all READMEs
- [ ] LLM mock infrastructure + full integration tests
