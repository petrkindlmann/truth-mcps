# Product Hunt Launch — Final

## Headline
Your pricing page says 10 seats. Your docs say 15.

## Tagline
LaunchLint finds contradictions across pricing pages, docs, and changelogs before customers do.

## Description
One of the most common SaaS launch bugs is not in the product. It is this: your pricing page says "Up to 10 team members", your help docs say "The Pro plan supports up to 15 collaborators", and your changelog still reflects a third version of the truth.

We built LaunchLint to catch that. Give it 2-10 URLs and it crawls them, extracts factual claims, and returns a report with exact quotes, severity, explanations, and recommended fixes.

In the sample audit, it scanned 3 surfaces, extracted 34 claims, and found 4 conflicts, including critical contradictions around seat limits, API limits, and free-trial length.

LaunchLint is part of truth-mcps, an open-source suite of MCP servers. The other tools cover stale screenshots, pricing/docs/Stripe mismatches, and outdated help-center content.

## Gallery
- Image 1: [REAL SCREENSHOT] side-by-side crop of the conflicting claims, tightly highlighted
- Image 2: [REPORT SCREENSHOT] summary block with 3 surfaces / 34 claims / 4 conflicts
- Image 3: [REPORT SCREENSHOT] one critical conflict with recommendation
- Image 4: [OPTIONAL] after-fix screenshot showing the corrected page

## Maker comment
Built this after seeing the same issue over and over: product shipped, but pricing/docs/changelog disagreed. Still early, public pages only for now, but I'd love to know what surfaces you'd want audited next.

## Made with
TypeScript, Model Context Protocol (MCP), Playwright, Claude API
