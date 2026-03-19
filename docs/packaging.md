# Packaging

## Decisions (frozen)

### 4 standalone MCP servers

| MCP | Why standalone |
|-----|---------------|
| LaunchLint | Flagship. Broadest appeal. Builds the entire shared core. |
| DemoDrift | Distinct capability (vision comparison). Most viral output. |
| PlanTruth | Distinct input surface (billing API). Different buyer. |
| SupportTruth | Distinct scale concern (500+ articles). Different buyer (support ops). |

### 3 agent skills

| Skill | Why skill, not MCP |
|-------|-------------------|
| ExpectationGap | Investigation workflow (crawl → walk flow → compare). Not a stable tool API. |
| ProofGraph | Analytical investigation. Orchestrates multiple steps. No persistent state. |
| PromiseLedger | Deferred. Too abstract without a demo corpus. Ships when promise extraction is proven. |

### 3 absorbed modes

| Mode | Lives inside | Why not standalone |
|------|-------------|-------------------|
| ClaimDiff | LaunchLint | Same engine pointed at two versions of one page. One tool, not a product. |
| ScopeGhost | PromiseLedger | Spec-vs-release comparison. Single function call. |
| RequirementDecay | PromiseLedger | Intent tracing. Needs too many integrations for standalone. |

## Distribution

- **Primary:** GitHub monorepo (star concentration)
- **Secondary:** npm packages under scope (e.g., `@truth-infra/mcp-server-launchlint`)
- **Tertiary:** MCP marketplace listings (after each MCP is usable in under 2 minutes)
- **Not planned:** SaaS dashboard, web app, hosted service

## Install path

Every MCP must work via `npx` with zero config beyond an API key:

```bash
npx @truth-infra/mcp-server-launchlint
```

Or added to MCP config:

```json
{
  "mcpServers": {
    "launchlint": {
      "command": "npx",
      "args": ["@truth-infra/mcp-server-launchlint"],
      "env": { "ANTHROPIC_API_KEY": "..." }
    }
  }
}
```

## 2-minute demo rule

If a product cannot be tried with URL(s) pasted in under 2 minutes, it is not a standalone MCP.

| MCP | Demo input |
|-----|-----------|
| LaunchLint | 3 URLs |
| DemoDrift | marketing URL + product URL |
| PlanTruth | pricing URL + docs URL |
| SupportTruth | help center URL + pricing URL |
