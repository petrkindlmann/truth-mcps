# Launch Pack — Final Copy + Assets + Strategy

This is the single source of truth for all launch content. Copy from here, not from individual files.

---

## Product Hunt

### Headline
Your pricing page says 10 seats. Your docs say 15.

### Tagline
LaunchLint finds contradictions across pricing pages, docs, and changelogs before customers do.

### Description
One of the most common SaaS launch bugs is not in the product. It is this: your pricing page says "Up to 10 team members", your help docs say "The Pro plan supports up to 15 collaborators", and your changelog still reflects a third version of the truth.

We built LaunchLint to catch that. Give it 2-10 URLs and it crawls them, extracts factual claims, and returns a report with exact quotes, severity, explanations, and recommended fixes.

In the sample audit, it scanned 3 surfaces, extracted 34 claims, and found 4 conflicts, including critical contradictions around seat limits, API limits, and free-trial length.

LaunchLint is part of truth-mcps, an open-source suite of MCP servers. The other tools cover stale screenshots, pricing/docs/Stripe mismatches, and outdated help-center content.

### Key Features
- Audit 2-10 public URLs across pricing pages, docs, changelogs, and marketing pages
- Return exact quotes, source URLs, severity, explanations, and recommendations
- Separate contradictions from coverage gaps
- Normalize obvious equivalents like $49/mo vs $49/month and seats vs users
- Run via MCP with npx mcp-server-launchlint

### Made With
TypeScript, MCP, Playwright, Claude API

### Gallery
- Image 1: [REAL SCREENSHOT] side-by-side crop of pricing page and help-doc conflict
- Image 2: [REPORT SCREENSHOT] summary block with 3 surfaces / 34 claims / 4 conflicts
- Image 3: [REPORT SCREENSHOT] one critical conflict with recommendation
- Image 4: [OPTIONAL] after-fix screenshot showing the corrected page

### Maker First Comment
Built this because we kept seeing the same failure mode: product shipped, but pricing, docs, and changelog disagreed. In the sample audit, LaunchLint found 4 conflicts across 3 surfaces, including a "10 team members" vs "15 collaborators" contradiction. Still early, public pages only for now, but I'd really like to know what surfaces people would want audited next.

### Prepared Replies

**"How is this different from Lighthouse / Percy / Vale?"**
Those tools solve different problems. Lighthouse checks performance and accessibility. Percy checks visual diffs. Vale checks writing style. LaunchLint checks whether the facts across pricing pages, docs, changelogs, and similar surfaces still agree.

**"Does it work on real sites?"**
Yes, as long as the pages are public. It crawls live URLs with Playwright, extracts claims, and reports contradictions with exact quotes and source URLs.

**"Why MCP?"**
Because this is a natural agent workflow. You add the server once, then ask your assistant to audit a few pages in plain English instead of learning a separate UI.

**"What are the current limitations?"**
Public pages only in v0.1, LLM key required, and long audits are not instant. False positives are possible, so the report is designed to show exact quotes and recommendations rather than hide the evidence.

---

## Reddit (r/SaaS)

### Title
We kept finding inconsistencies between our pricing page and help docs, so I built a tool for it

### Post
We kept running into the same boring but expensive problem: the app was fine, but the surfaces around it disagreed.

The clearest example was stuff like this: pricing says "10 team members", help docs say "15 collaborators", changelog says something else again. Different people updated different pages on different schedules, and nobody owned the final "does this all still agree?" check.

I realized none of the tools we already used were meant to catch this. QA tests behavior. Lighthouse checks performance/accessibility. Percy checks visuals. Vale checks writing. None check whether your pricing page, docs, and changelog still agree on the same facts.

So I built truth-mcps. The main server is LaunchLint: you give it a few URLs, it crawls them, extracts claims, and flags contradictions with exact quotes and recommendations. There are also smaller tools for stale screenshots, pricing/Stripe mismatches, and outdated help-center articles.

Repo: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)

Still early. Public pages only for now, some edge cases will exist, and long audits are not instant. But it already feels more useful than manually cross-checking launch surfaces.

Curious whether other SaaS teams run into this too, or if this is too niche.

### Image
Attach exactly one screenshot: the strongest contradiction, not a product collage.

### First Comment (proof)
Here's the kind of output it returns from the sample audit:

```json
{
  "summary": {
    "surfacesScanned": 3,
    "claimsExtracted": 34,
    "conflictsFound": 4,
    "critical": 2
  },
  "conflicts": [
    {
      "topic": "pro-plan-seat-limit",
      "severity": "critical",
      "explanation": "Pricing page says Pro plan allows 10 team members. Help docs say 15 collaborators.",
      "recommendation": "Verify the actual enforced limit in your billing system. Update whichever surface is wrong."
    }
  ]
}
```

### Prepared Replies

**"This feels promotional"**
Fair. I tried to keep it useful first because I genuinely kept hitting this problem. Happy to delete if it feels off, but I figured other teams might have the same "pricing says one thing, docs say another" issue.

**"Couldn't you just diff text?"**
The hard part is grouping related claims that are phrased differently. "$49/mo" vs "$49/month", "seats" vs "users", "Pro" vs "Professional". The output is only useful if it can resolve those into the same topic before comparing them.

**"Who cares?"**
Usually support does first. Then PMM. Then whoever gets pulled into the "which page is actually correct?" thread.

---

## LinkedIn

### Post
After a pricing change, the pricing page gets updated.

The help docs do not.
The changelog keeps the old limit.
Support gets the ticket.

That is a very normal SaaS ops failure, and almost nobody has tooling for it.

We built truth-mcps, an open-source set of MCP servers that audit customer-facing surfaces for factual consistency. LaunchLint crawls your pricing page, docs, and changelog, extracts claims, and returns contradictions with exact quotes, severity, and recommendations.

Example: one sample audit scanned 3 surfaces, extracted 34 claims, and found 4 conflicts. One critical issue: pricing page said "Up to 10 team members" while help docs said "The Pro plan supports up to 15 collaborators".

If you own launches, pricing updates, or help-center accuracy, I'd love your feedback: github.com/petrkindlmann/truth-mcps

### First Comment
If you own launches, pricing updates, or help-center accuracy, I'd love to know what surfaces drift most often in your org: pricing, docs, changelog, onboarding, or billing.

---

## LinkedIn Carousel (6 slides)

### Slide 1
**Text:** Your pricing page says "10 team members". Your help docs say "15 collaborators".
**Image:** [SCREENSHOT: side-by-side crop of the live claims, both highlighted]

### Slide 2
**Text:** This is a real SaaS launch bug. Not a code bug. A truth bug.
**Image:** [VISUAL: same screenshots with "pricing" and "help docs" labels]

### Slide 3
**Text:** Nobody usually owns this check. PMM updates pricing. Support owns docs. Product ships the feature. Billing lives elsewhere.
**Image:** [VISUAL: 4-box diagram: pricing / docs / changelog / billing]

### Slide 4
**Text:** We built LaunchLint to catch this. It crawls a few URLs, extracts factual claims, and flags contradictions with exact quotes.
**Image:** [SCREENSHOT: report summary block]

### Slide 5
**Text:** Sample audit: 3 surfaces scanned. 34 claims extracted. 4 conflicts found.
**Image:** [SCREENSHOT: summary numbers highlighted]

### Slide 6
**Text:** Example conflict: Pricing: "Up to 10 team members". Help docs: "The Pro plan supports up to 15 collaborators". Recommendation: verify the actual enforced limit and update the wrong surface.
**Image:** [SCREENSHOT: one conflict object with severity and recommendation]

### Caption
After every pricing or packaging change, one surface gets updated and another gets missed. That is how you end up with a pricing page that says "10 team members", help docs that say "15 collaborators", and support tickets asking which one is true.

We built truth-mcps for that. The flagship server, LaunchLint, audits a few URLs and returns contradictions with exact quotes, severity, explanations, and recommendations.

One sample audit scanned 3 surfaces, extracted 34 claims, and found 4 conflicts.

Repo: github.com/petrkindlmann/truth-mcps

---

## Twitter/X Thread (7 tweets)

### Tweet 1
Your pricing page says "10 team members". Your help docs say "15 collaborators". Your changelog says something else. This is one of the most common SaaS launch bugs, and customers usually find it first.

[IMAGE: side-by-side contradiction crop]

### Tweet 2
Existing tools do not catch it. Lighthouse checks performance. Percy checks visual diffs. Vale checks writing. None check whether your customer-facing surfaces still agree on the same facts.

[IMAGE: simple comparison graphic]

### Tweet 3
We built truth-mcps for that. LaunchLint crawls a few URLs, extracts factual claims, normalizes obvious equivalents, and flags contradictions across surfaces.

[IMAGE: simple architecture graphic]

### Tweet 4
Example audit: 3 surfaces scanned, 34 claims extracted, 4 conflicts found.

[IMAGE: report summary screenshot]

### Tweet 5
One critical conflict: pricing page said "Up to 10 team members". Help docs said "The Pro plan supports up to 15 collaborators".

[IMAGE: conflict block screenshot]

### Tweet 6
Another: changelog announced "15,000 API calls/month", while pricing still said "10,000". Same product, different truths.

[IMAGE: second conflict screenshot]

### Tweet 7
Try it with: npx mcp-server-launchlint

Repo: github.com/petrkindlmann/truth-mcps
Built with MCP + Playwright + Claude. cc @AnthropicAI

[IMAGE: terminal or repo screenshot]

---

## Dev.to Article

Title and full body in: docs/launch/content/devto-blog-post.md

### Suggested Hero Caption
A real contradiction is more compelling than a feature list: pricing says "10 team members", help docs say "15 collaborators".

### Suggested Inline Captions
- [CAPTION 1] The contradiction on the source pages
- [CAPTION 2] LaunchLint's summary: 3 surfaces, 34 claims, 4 conflicts
- [CAPTION 3] A critical conflict with exact quotes and recommendation
- [CAPTION 4] Optional after-fix screenshot

### Suggested CTA
If you want this post to land, do not publish it with generic mockups. Run one real audit first. Show the source-page contradiction, the report summary, and the recommendation. "We built a tool" is mildly interesting. "We ran this on 3 pages and found 4 contradictions" is proof.

---

## MCP Directory Listings

Full text for all 4 servers in: docs/launch/content/mcp-directory-listings.md

---

## Short Proof Snippets (paste anywhere)

**LaunchLint:** 3 surfaces scanned, 34 claims extracted, 4 conflicts found. Critical: pricing says 10 team members, help docs say 15 collaborators.

**DemoDrift:** 3 screenshots analyzed, 2 definitely stale, 1 likely stale. Hero screenshot still shows the old top navigation; current product uses a sidebar.

**PlanTruth:** Pricing says 15 seats, help docs say 10, Stripe metadata says 15. Help docs still show the old seat limit.

**SupportTruth:** 48 articles scanned, 12 with issues, 5 wrong plan names. High-traffic article still references a plan renamed 3 months ago.

---

## Best Hooks (ranked)

1. Your pricing page says 10 seats. Your docs say 15.
2. Nobody owns this bug.
3. We ran this on 3 pages and found 4 contradictions.
4. Lighthouse catches slow pages. This catches factual contradictions.
5. The app was right. The customer-facing surfaces were not.
6. Different teams update different pages. Customers see the mismatch.

---

## Strong CTA Options

- Curious what contradictions this would catch on your site.
- If you own launches or pricing updates, I'd love your feedback.
- If your team has ever had "the site says X but the product says Y" tickets, this is for you.
- Open source: github.com/petrkindlmann/truth-mcps

---

## What to Avoid

- "AI-powered" as the main hook
- A collage of all four products in one social post
- Full JSON dumps without highlighting
- Generic launch language like "revolutionary" or "game-changing"
- Multiple examples in one short post
- "Developers and businesses alike" or other broad-audience copy
- Full-page screenshots with tiny unreadable text
- Synthetic claims presented as if they were real

---

## How to Create Real Proof Assets

1. Pick one product with 3 public URLs (pricing, help docs, changelog)
2. Run: npx mcp-server-launchlint, ask agent to lint those 3 URLs
3. Pick only one contradiction — the one with concrete numbers
4. Capture: quote on page A, quote on page B, summary block, one conflict block
5. Crop tightly, highlight the exact conflicting words
6. Label with small text: "pricing", "help docs", "report"
7. If demo data, label "demo audit". If real, say "real audit from live pages"
8. If the issue got fixed, show the after screenshot too

---

## Posting Order

1. MCP directories (mcp.so, smithery.ai, mcpmarket.com)
2. Product Hunt (Tuesday or Wednesday, 12:01 AM PT)
3. Twitter/X thread (same day as PH)
4. LinkedIn post + carousel (same day)
5. Reddit r/SaaS (day 2-3)
6. dev.to blog post (day 3-5)
