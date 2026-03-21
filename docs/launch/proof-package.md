# Proof Package — Final System

## The 4 Receipts

Use the same 4 assets everywhere:

| Receipt | What it shows | How to make it |
|---------|--------------|----------------|
| Receipt 1 | Side-by-side crop of conflicting claims on live pages | Screenshot both pages, crop to the exact lines, place side by side, highlight with red boxes |
| Receipt 2 | LaunchLint summary: 3 surfaces, 34 claims, 4 conflicts | Screenshot the JSON output or format it clean |
| Receipt 3 | One conflict block with severity, explanation, recommendation | Crop from the JSON output |
| Receipt 4 | Optional "fixed" screenshot after the update | Screenshot the corrected page |

## Best Post Formula

1. Show one embarrassing contradiction
2. Show the tool catching it
3. Show the exact output
4. Say what got fixed

## Demo Data (use until you have a real audit)

From the repo examples:
- 3 surfaces scanned
- 34 claims extracted
- 4 conflicts found (3 contradictions, 1 coverage gap)
- "Up to 10 team members" vs "The Pro plan supports up to 15 collaborators"
- "10,000 API calls/month" vs "Pro plan now includes 15,000 API calls per month"
- "14-day free trial" vs "Your free trial lasts 7 days"

## How to Get Real Proof

```bash
# Add to your MCP config, then ask your agent:
"Lint these pages for consistency:
 https://example.com/pricing
 https://help.example.com/plans
 https://example.com/changelog"
```

Capture from the result:
1. The summary block (surfacesScanned, claimsExtracted, conflictsFound)
2. The strongest single contradiction (two claims, different numbers)
3. The exact quoted text from each source page
4. The recommendation

Then make 3 crops:
- Source page A quote (highlighted)
- Source page B quote (highlighted)
- Report snippet (JSON or formatted)

## Per-Channel Asset Rules

| Channel | How many assets | What to use |
|---------|----------------|-------------|
| Product Hunt | 3 images | Receipt 1 (hero), Receipt 2, Receipt 3 |
| Reddit | 1 image only | Receipt 1 (the contradiction). Less is more on Reddit. |
| LinkedIn | 3-slide carousel | Slide 1: Receipt 1, Slide 2: Receipt 2, Slide 3: Receipt 3 |
| Twitter/X | 2 images | Tweet 1: Receipt 1, Tweet 4: Receipt 2 |
| dev.to | Inline code blocks | JSON snippets, no screenshots needed |
| MCP directories | None | Text-only |

## LinkedIn Carousel Script

### Slide 1 — The Hook
**Text overlay:** "Your pricing page says 10 seats. Your docs say 15."
**Image:** Side-by-side crop of pricing page and help docs with conflicting lines highlighted in red
**Caption:** Nobody owns this bug.

### Slide 2 — The Audit
**Text overlay:** "3 surfaces scanned. 34 claims extracted. 4 conflicts found."
**Image:** Clean screenshot of the LaunchLint JSON summary block
**Caption:** LaunchLint crawled the pricing page, help docs, and changelog.

### Slide 3 — The Fix
**Text overlay:** "Critical: seat limit mismatch"
**Image:** The conflict object showing severity, explanation, and recommendation
**Caption:** Exact quotes, severity, and what to fix. Open source: github.com/petrkindlmann/truth-mcps

## Viral Hooks (ranked by strength)

1. "Your pricing page says 10 seats. Your docs say 15."
2. "We ran this on 3 pages and found 4 contradictions."
3. "Nobody owns this bug."
4. "Lighthouse catches slow pages. What catches factual contradictions?"
5. "We audited our own launch and found the changelog, pricing, and docs disagreed."

## Screenshot Creation Checklist

- [ ] Crop tightly — contradiction text only, not full pages
- [ ] Highlight the exact conflicting text with red boxes or arrows
- [ ] Use consistent font/background for side-by-side comparison
- [ ] If synthetic data, label as "demo data" in small text
- [ ] If real audit, say "real audit from live pages"
- [ ] Redact company name if needed, but keep the numbers visible

## What to Avoid

- Full-page screenshots with tiny unreadable text
- Raw JSON walls without highlighting
- Synthetic claims presented as if they were real
- Five different examples in one post (one strong receipt beats five weak ones)

## Content Files Ready for Publishing

All copy-paste ready in `docs/launch/content/`:

| File | Channel | Format |
|------|---------|--------|
| `product-hunt.md` | Product Hunt | Headline + tagline + description + asset markers |
| `reddit.md` | r/SaaS, r/startups | Founder-style post + 1 screenshot |
| `linkedin.md` | LinkedIn feed | Short proof-led post |
| `linkedin-carousel.md` | LinkedIn carousel | 8 slides with text + image specs |
| `twitter-thread.md` | Twitter/X | 7 tweets with image markers |
| `mcp-directory-listings.md` | mcp.so, smithery.ai | 4 server descriptions (text only) |
| `devto-blog-post.md` | dev.to, Hashnode | ~1200 word technical article |
