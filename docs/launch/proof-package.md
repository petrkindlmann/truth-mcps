# Proof Package Guide

## Core Principle
Lead every post with one real mismatch, then prove it in 3 layers:
1. The source pages: pricing says X, help docs say Y
2. The audit result: 3 surfaces, 34 claims, 4 conflicts
3. The consequence: support tickets, confused buyers, shipped-inconsistent messaging

## Asset Order (use in every channel)

### Screenshot 1: The Contradiction
- Two conflicting page snippets side by side
- Exact claims highlighted with boxes/arrows
- Crop tightly around the contradiction, not full-page
- If synthetic, label "demo data". If real, say "real audit from live pages"

### Screenshot 2: The Report Summary
- LaunchLint JSON output showing surfacesScanned, claimsExtracted, conflictsFound
- Also show contradictions vs coverageGaps counts

### Screenshot 3: One Conflict Detail
- A single conflict object showing:
  - topic
  - severity: "critical"
  - claims with surfaceUrl and text
  - explanation
  - recommendation

### Screenshot 4 (optional): The Fix
- "After" screenshot showing the corrected page

## Best Viral Angles

These hooks outperform feature lists:

- "We ran this on 3 pages and found 4 contradictions in 2 minutes"
- "Your pricing page says 10 seats. Your docs say 15. Nobody owns this bug."
- "Lighthouse catches slow pages. Percy catches pixel diffs. What catches factual contradictions?"
- "We audited our own launch surfaces and found the changelog, pricing page, and docs disagreed"

## How to Get Real Data

1. Pick 3 real URLs from one product (your own or a public SaaS)
2. Run: `npx mcp-server-launchlint` with those URLs
3. Choose the single clearest contradiction from the output
4. Screenshot the quoted lines from both pages
5. Screenshot the report summary
6. Write whether the audit led to a fix

## Strongest "Proof" Lines

Not technical — outcome-driven:
- "We found 4 conflicts before launch"
- "One high-traffic help article still had the old plan name"
- "Marketing hero image still showed the pre-redesign nav"
- "Pricing and Stripe agreed, docs were stale"

## Per-Channel Asset Rules

| Channel | Assets | Notes |
|---------|--------|-------|
| Product Hunt | 3 screenshots | Contradiction, summary, one conflict detail |
| Reddit | 1 screenshot only | The single strongest contradiction. Less is more. |
| LinkedIn | Carousel (3 slides) | Contradiction → summary → recommendation |
| Twitter/X | 2 images | Tweet 1: contradiction. Tweet 4: JSON summary. |
| dev.to | Inline code blocks | JSON output snippets, no screenshots needed |
| MCP directories | None | Text-only listings |
