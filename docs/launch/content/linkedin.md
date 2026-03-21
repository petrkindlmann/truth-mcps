# LinkedIn Post — proof-first version

After a pricing change, the pricing page gets updated.

The help docs do not.
The changelog reflects the old limit.
Support gets the ticket.

That is a very normal SaaS ops failure, and almost nobody has tooling for it.

We built truth-mcps, an open-source set of MCP servers that audit customer-facing surfaces for factual consistency. LaunchLint crawls your pricing page, docs, and changelog, extracts claims, and returns contradictions with exact quotes, severity, and recommendations.

Example: one sample audit scanned 3 surfaces, extracted 34 claims, and found 4 conflicts. One critical issue: pricing page said "Up to 10 team members" while help docs said "The Pro plan supports up to 15 collaborators".

If you own launches, pricing updates, or help-center accuracy, I'd love your feedback: github.com/petrkindlmann/truth-mcps

## Assets
- [CAROUSEL: slide 1 = contradiction quote, slide 2 = report summary, slide 3 = recommendation]
- Best if this is a real audit or clearly labeled demo data
