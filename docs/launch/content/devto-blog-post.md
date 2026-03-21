# Dev.to Blog Post — Proof-First Version

## Title
Your pricing page says 10 seats. Your docs say 15. This is the SaaS bug nobody owns.

## Tags
mcp, typescript, playwright, saas, devtools

## Body

The most common SaaS launch bugs are not always in the product. Sometimes the app is correct, the deploy is fine, and QA passes, but the surfaces around the product disagree with each other. Your pricing page says "Up to 10 team members". Your help docs say "The Pro plan supports up to 15 collaborators". Your changelog announces a new API limit that never made it back to pricing. Customers are the first ones to notice.

[SCREENSHOT: side-by-side crop of the two conflicting quotes]

This happens because every SaaS company has multiple surfaces describing the same truth: pricing pages, help docs, changelogs, marketing pages, onboarding flows, and billing systems. They are maintained by different people on different schedules. PMM updates one page. Support owns another. Product ships the actual behavior. Finance or ops updates Stripe. Nobody owns the final check that all of those surfaces still agree.

And the existing tools are aimed at different failure modes. Lighthouse checks performance and accessibility. Percy checks visual changes. Vale checks style and wording. All useful. None answer the question: "Do these pages still agree on what the Pro plan actually includes?"

That is why I built `truth-mcps`, an open-source set of MCP servers for cross-surface consistency checks. The flagship server is LaunchLint. You give it 2-10 public URLs, it crawls them with Playwright, extracts verifiable claims, groups related claims by topic, and returns a report with contradictions, coverage gaps, severity, exact quotes, explanations, and recommendations.

[SCREENSHOT: LaunchLint summary showing 3 surfaces scanned / 34 claims extracted / 4 conflicts found]

Here is the kind of output that matters. In the sample report, LaunchLint scanned 3 surfaces, extracted 34 claims, and found 4 conflicts. One critical contradiction was about seat limits. The pricing page said "Up to 10 team members". The help docs said "The Pro plan supports up to 15 collaborators". Another critical contradiction was about API limits: the changelog announced "15,000 API calls per month", while pricing still showed "10,000".

[SCREENSHOT: one full conflict object with severity, explanation, and recommendation]

This is not just a text-matching problem. Real customer-facing content describes the same concept in different ways. One page says "$49/mo", another says "$49/month". One says "seats", another says "users". One says "Professional", another says "Pro". So the architecture matters.

The pipeline in truth-mcps is: crawl -> extract -> normalize -> compare -> report.

Crawling uses Playwright so JavaScript-rendered pages, accordions, and tabs behave like they would for a real visitor. Claim extraction uses a language model to pull out factual statements with provenance: what was claimed, on which URL, about which subject, in what context. Then a deterministic normalizer handles obvious equivalences before the model has to reason about them. That cuts noise and keeps the expensive semantic work focused on actual ambiguity.

After that, claims are grouped into topics and compared cluster by cluster rather than by doing a naive pairwise diff. That is the difference between a noisy tool and a useful one. The report should say "your Pro plan seat limit is inconsistent across pricing and docs," not "sentence A differs from sentence B."

### MCP as the interface

MCP makes this a natural interface. Instead of building a separate dashboard, you can add the server to your MCP config and ask your agent something plain-English like: "Lint these pages for consistency: pricing, docs, changelog." The agent can then call the tool, inspect the report, and help interpret what to fix first.

A minimal config looks like this:

```json
{
  "mcpServers": {
    "launchlint": {
      "command": "npx",
      "args": ["mcp-server-launchlint"],
      "env": {
        "ANTHROPIC_API_KEY": "sk-ant-..."
      }
    }
  }
}
```

Then you can prompt your agent with something like:

```
Lint these pages for consistency:
https://example.com/pricing
https://help.example.com/plans
https://example.com/changelog
```

### Receipts, not claims

The strongest part of this workflow is that it produces receipts. Not a vague "there may be inconsistencies," but exact quotes, source URLs, severity, and a recommendation like "verify the actual enforced limit in billing" or "update the pricing page if the change shipped." That makes it usable by PMM, support ops, founders, and technical PMs without asking them to manually diff three different surfaces.

### The rest of the suite

There are three other servers in the repo too. DemoDrift finds stale product screenshots on marketing pages. PlanTruth checks whether pricing pages, help docs, and Stripe agree on plan names, prices, limits, and features. SupportTruth scans a help center and prioritizes outdated articles. The shared idea is simple: SaaS teams already have tooling for code quality and visual quality. They do not have enough tooling for truth consistency across surfaces.

[VISUAL: optional 4-card graphic for LaunchLint / DemoDrift / PlanTruth / SupportTruth]

### Make it real

If you want to make this post perform better, do not publish it with generic mockups. Run one real audit first. Pick the clearest contradiction. Show the two live quotes side by side. Show the summary block. Show the recommendation. If you fix it, show the after screenshot too. "We built a tool" is mildly interesting. "We ran this on 3 pages and found 4 contradictions" is proof.

Repo: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)
