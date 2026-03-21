# Product Hunt Launch (proof-first version)

## Headline
Your pricing page says 10 seats. Your docs say 15.

## Tagline
LaunchLint finds contradictions across pricing pages, docs, and changelogs before customers do.

## Description
We kept seeing the same launch bug: the product shipped fine, but the surfaces around it disagreed. Pricing page said "Up to 10 team members". Help docs said "The Pro plan supports up to 15 collaborators". Changelog announced a different API limit again.

So we built LaunchLint, the flagship MCP server in truth-mcps. You give it 2-10 URLs, it crawls them, extracts factual claims, and returns a conflict report with exact quotes, severity, explanations, and recommended fixes.

In one sample audit, it scanned 3 surfaces, extracted 34 claims, and found 4 conflicts: 3 contradictions and 1 coverage gap. That included a seat-limit mismatch, an API-limit mismatch, and a free-trial inconsistency.

truth-mcps also includes DemoDrift for stale screenshots, PlanTruth for pricing/docs/Stripe mismatches, and SupportTruth for outdated help-center articles.

## Key features
- Audit 2-10 URLs across pricing pages, docs, changelogs, and marketing pages
- Return exact conflicting quotes, source URLs, severity, and recommendations
- Separate contradictions from coverage gaps so teams know what is broken vs missing
- Normalize obvious equivalents before comparison ($49/mo = $49/month, seats = users)
- Run through MCP with `npx mcp-server-launchlint` and an API key

## Made with
TypeScript, Model Context Protocol (MCP), Playwright, Claude API

## Assets needed
- [SCREENSHOT 1: side-by-side pricing page snippet vs help doc snippet, contradictory claims highlighted]
- [SCREENSHOT 2: LaunchLint JSON summary — surfacesScanned: 3, claimsExtracted: 34, conflictsFound: 4]
- [SCREENSHOT 3: one critical conflict object showing severity, explanation, recommendation]
