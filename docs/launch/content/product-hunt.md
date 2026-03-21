# Product Hunt Launch

## Headline
truth-mcps

## Tagline
LaunchLint finds inconsistencies across your pricing page, docs, and changelog before your customers do.

## Description
One of the most common SaaS launch bugs is not in the code. It is this: your pricing page says "Up to 10 team members," your help docs say "15 collaborators," and your changelog says "unlimited for Pro." Everything shipped. Everything looks fine. Customers are the first ones to notice the contradiction.

That is the problem LaunchLint solves. You give it 2-10 URLs, it crawls them, extracts factual claims, and returns a conflict report with severity, exact quotes, explanations, and recommended fixes. In the sample audit, it scanned 3 surfaces, extracted 34 claims, and found 4 conflicts, including critical contradictions around seat limits, API limits, and free trial length.

LaunchLint is the flagship server in truth-mcps, an open-source suite of MCP servers for cross-surface consistency. The rest of the suite covers stale product screenshots (DemoDrift), pricing/help-docs/Stripe mismatches (PlanTruth), and outdated help center content (SupportTruth).

This is not a launch checklist, visual regression tool, or docs linter. Lighthouse checks performance. Percy checks pixels. Vale checks wording. truth-mcps checks whether the facts across your customer-facing surfaces actually agree.

## Key features
- Audit 2-10 URLs across pricing pages, docs, changelogs, and marketing pages
- Return exact conflicting quotes, source URLs, severity, and recommendations
- Separate contradictions from coverage gaps so teams know what is broken vs missing
- Normalize obvious equivalents before comparison, like "$49/mo" vs "$49/month" and "seats" vs "users"
- Run through MCP with `npx mcp-server-launchlint` and an API key

## Made with
- TypeScript
- Model Context Protocol (MCP)
- Playwright
- Claude API
