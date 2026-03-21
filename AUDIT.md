# Completion Audit — 2026-03-21

## Status: Complete

All P0, P1, and P2 items are done. 147 tests passing. 4 MCP servers bundled and working. CI configured.

### What was built
- 4 MCP servers: LaunchLint (4 tools), DemoDrift (3 tools), PlanTruth (2 tools), SupportTruth (3 tools)
- 13 core modules with shared engine
- 2 agent skills (prompt templates)
- 147 tests across 10 test files
- GitHub Actions CI
- esbuild bundling for standalone npm packages

### What was hardened
- SSRF protection on all Playwright navigation and image fetches (IPv4 + IPv6)
- Prompt injection protection (XML data tags + system instructions)
- LLM call timeouts (60s) and concurrency limiting (semaphore, default 5)
- Browser mutex (prevents orphaned Chromium processes)
- Structured JSON logging (configurable log level)
- Configurable runtime (crawl timeout, User-Agent, LLM concurrency)
- Stripe key in env var (not tool argument), error messages sanitized
- Markdown escaping in report output
- Silent LLM failure surfacing (skippedClusterCount)
- Deterministic pre-normalization before LLM comparison
- Cluster-level conflict detection (rules-first, LLM-second)
- Claim provenance (subject, speaker, temporal context, qualifiers)
- Contradiction vs coverage-gap separation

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
- [ ] DNS rebinding protection in SSRF validator
- [ ] OpenAI vision model validation (check model supports vision before calling)
- [ ] Configurable LLM retry count (currently hardcoded to 2)
