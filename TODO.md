# TODO

## Pre-launch
- [ ] `npm publish` each server package
- [ ] Verify `npx mcp-server-launchlint` works on a fresh machine

## Post-launch
- [ ] MCP server integration tests (1 per server, mocked LLM, using MCP client SDK)
- [ ] MCP marketplace listings
- [ ] SSE/HTTP transport (when MCP spec stabilizes)

## Future
- [ ] Authenticated page crawling (cookies, tokens, login sequences)
- [ ] Scheduled/recurring audits (needs persistence layer)
- [ ] PromiseLedger skill (ships when promise extraction accuracy is proven)
- [ ] DNS rebinding protection in SSRF validator
