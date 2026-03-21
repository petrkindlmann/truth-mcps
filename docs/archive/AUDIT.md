# Completion Audit — 2026-03-21

## Status: Complete. All audit findings resolved.

147 tests passing across 10 test files. 4 MCP servers bundled and working. CI configured.

### What was built
- 4 MCP servers: LaunchLint (4 tools), DemoDrift (3 tools), PlanTruth (2 tools), SupportTruth (3 tools)
- 13 core modules with shared engine
- 2 agent skills (prompt templates)
- 147 tests across 10 test files
- GitHub Actions CI (build + test all packages on push/PR)
- esbuild bundling for standalone npm packages

### What was hardened
- SSRF protection on all Playwright navigation and image fetches (IPv4 + IPv6 private ranges)
- Prompt injection protection (XML data tags + system instructions on all user content)
- LLM call timeouts (60s AbortSignal) and concurrency limiting (semaphore, default 5)
- Browser mutex (prevents orphaned Chromium processes under concurrent calls)
- Structured JSON logging (configurable log level via TRUTH_LOG_LEVEL, data nested to prevent key collision)
- Configurable runtime (crawl timeout, User-Agent, LLM concurrency via env vars)
- Stripe key in env var (never in tool arguments or error messages)
- Markdown escaping in report output (|, *, _, ~, `, \, #, [, ], <, >)
- Report warnings array surfaces skipped clusters and failed crawls
- Image media type detection from magic bytes (JPEG/PNG/GIF/WebP) — correct media_type sent to vision APIs
- Image size enforcement on actual response body (not just Content-Length header)
- Deterministic pre-normalization before LLM comparison (prices, units, plan names, numbers)
- Cluster-level conflict detection (deterministic rules first, LLM only for unresolved)
- Claim provenance (subject, speaker, temporal context, qualifiers, source section)
- Claim deduplication post-extraction (prevents duplicates from overlapping stateTexts)
- Contradiction vs coverage-gap separation with surface authority model
- Entity resolver batched LLM calls (20 per batch, no hard cap)
- Entity resolver canonical name prefers shorter topic (not arbitrary lexicographic)
- Concurrent page crawling (3 pages in parallel instead of serial)
- Toggle verification in stateful crawler (captures state only when content changed)
- PlanTruth plan name matching uses word boundaries (not substring includes)
- SupportTruth prioritize_updates requires reference URL (same guard as audit_helpcenter)
- Overly broad "requests" synonym removed (only "api requests"/"api calls" map now)

---

## Deferred TODO

These require product decisions, external infrastructure, or npm publishing:

### Requires npm publish
- [ ] Publish to npm registry (each server as standalone package)
- [ ] MCP marketplace listings (after npm publish)
- [ ] Verify `npx mcp-server-launchlint` works from npm

### Requires product design
- [ ] Authenticated page crawling (needs auth flow: cookies, tokens, login sequences)
- [ ] Scheduled/recurring audits (needs persistence: where to store results, how to diff between runs)
- [ ] PromiseLedger skill (deferred per docs/portfolio.md — ships when promise extraction accuracy is proven)

### Nice to have
- [ ] MCP server integration tests (full tool pipeline with MCP client SDK, mocked LLM)
- [ ] resolveEntities LLM fallback integration tests
- [ ] DNS rebinding protection in SSRF validator (requires custom DNS resolver — disproportionate for current threat model)
- [ ] OpenAI vision model validation (check model supports vision before calling)
- [ ] Configurable LLM retry count (currently hardcoded to 2)
- [ ] SSE/HTTP transport (waiting for MCP spec to stabilize)
