# LinkedIn Carousel — Final 8-Slide Script

## Slide 1
**Text:** Your pricing page says "10 team members". Your help docs say "15 collaborators".
**Image:** Tight side-by-side crop of the two live claims, both highlighted
**Label:** [SCREENSHOT: pricing quote left, docs quote right, red highlight on numbers]

## Slide 2
**Text:** This is a real SaaS launch bug. Not a code bug. A truth bug.
**Image:** Same screenshots with "pricing" / "help docs" labels added
**Label:** [VISUAL: labeled side-by-side]

## Slide 3
**Text:** Nobody usually owns this check. PMM updates the pricing page. Support owns the help center. Product ships the feature. Billing lives somewhere else.
**Image:** Simple 4-box diagram: pricing / docs / changelog / billing
**Label:** [VISUAL: 4 boxes, no arrows, clean]

## Slide 4
**Text:** We built LaunchLint to catch this. It crawls a few URLs, extracts factual claims, and flags contradictions with exact quotes.
**Image:** LaunchLint report summary screenshot
**Label:** [SCREENSHOT: summary JSON block]

## Slide 5
**Text:** Sample audit: 3 surfaces scanned. 34 claims extracted. 4 conflicts found.
**Image:** Summary block from report, numbers highlighted
**Label:** [SCREENSHOT: zoomed summary numbers]

## Slide 6
**Text:** Example conflict: Pricing: "Up to 10 team members". Help docs: "The Pro plan supports up to 15 collaborators". Recommendation: verify the actual enforced limit and update the wrong surface.
**Image:** One conflict object with severity + recommendation
**Label:** [SCREENSHOT: conflict JSON with severity: critical]

## Slide 7
**Text:** Lighthouse checks performance. Percy checks pixels. Vale checks writing. This checks whether your customer-facing surfaces agree on the facts.
**Image:** Simple comparison table (4 rows)
**Label:** [VISUAL: table — Tool | What it checks | What it misses]

## Slide 8
**Text:** Open source: truth-mcps. If you own launches, pricing updates, or help-center accuracy, I'd love your feedback.
**Image:** GitHub repo header or clean product graphic
**Label:** [SCREENSHOT: GitHub repo page or logo]

## Carousel Caption
After every pricing or packaging change, one surface gets updated and another gets missed. That is how you end up with a pricing page that says "10 team members", help docs that say "15 collaborators", and support tickets asking which one is true.

We built truth-mcps for that. The flagship server, LaunchLint, audits a few URLs and returns contradictions with exact quotes, severity, explanations, and recommendations.

One sample audit scanned 3 surfaces, extracted 34 claims, and found 4 conflicts.

Repo: github.com/petrkindlmann/truth-mcps
