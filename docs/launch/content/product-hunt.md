# Product Hunt Launch — Final Version

## Headline
Your pricing page says 10 seats. Your docs say 15.

## Tagline
LaunchLint finds contradictions across pricing pages, docs, and changelogs before customers do.

## Description
One of the most common SaaS launch bugs is not in the code. It is this: your pricing page says "Up to 10 team members", your help docs say "The Pro plan supports up to 15 collaborators", and your changelog still reflects a third version of the truth.

We built LaunchLint to catch that. You give it 2-10 URLs, it crawls them, extracts factual claims, and returns a conflict report with exact quotes, severity, explanations, and recommended fixes.

In the sample audit, LaunchLint scanned 3 surfaces, extracted 34 claims, and found 4 conflicts, including critical contradictions around seat limits, API limits, and free-trial length.

LaunchLint is the flagship server in truth-mcps, an open-source suite of MCP servers. The other tools cover stale product screenshots, pricing/docs/Stripe mismatches, and outdated help-center content.

## Key features
- Audit 2-10 URLs across pricing pages, docs, changelogs, and marketing pages
- Return exact conflicting quotes, source URLs, severity, and recommendations
- Separate contradictions from coverage gaps
- Normalize obvious equivalents ($49/mo = $49/month, seats = users)
- Run with npx mcp-server-launchlint and an API key

## Made with
TypeScript, Model Context Protocol (MCP), Playwright, Claude API

## Assets
- [HERO IMAGE: side-by-side screenshot of pricing and help docs with the conflicting text highlighted]
- [SECOND IMAGE: LaunchLint JSON summary showing 3 surfaces / 34 claims / 4 conflicts]
- [THIRD IMAGE: one critical conflict with recommendation]
