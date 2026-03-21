# Technical Blog Post (dev.to / Hashnode)

## Title
The SaaS launch bug nobody owns: cross-surface consistency

## Tags
mcp, typescript, playwright, saas, devtools

## Body

A lot of SaaS teams have a launch problem that does not show up in QA, CI, or visual regression.

The pricing page says "Up to 10 team members."
The help docs say "15 collaborators."
The changelog says "Pro now includes unlimited seats."
Stripe enforces 10.

Nothing is technically broken in the app. The copy on each page looks polished. But the system of truth around the product is fragmented, and customers notice the contradiction before the team does.

That is the problem `truth-mcps` is built to catch.

`truth-mcps` is an open-source TypeScript monorepo with four MCP servers for auditing consistency across SaaS customer-facing surfaces. The flagship server, LaunchLint, checks whether pages like pricing, docs, changelogs, and marketing pages agree on the same claims. The rest of the suite handles stale marketing screenshots, plan inconsistencies across pricing/help docs/Stripe, and outdated help-center articles.

The interesting part is not just that inconsistencies happen. It is why they are so hard to catch.

Different teams own different surfaces. PMM updates the pricing page. Support owns the knowledge base. Product ships the actual behavior. Billing lives in Stripe. The changelog gets published by whoever shipped the feature. Each surface is updated on a different schedule, often by a different person, with a different definition of "done."

There is also no shared format for the information you are trying to compare. One page says "$49/mo." Another says "$49/month." One page says "seats." Another says "users." One says "Professional." Another says "Pro." Humans instantly understand these are probably related. Software usually does not, unless you build for it.

And the existing tools around launch quality are aimed at different failure modes. Lighthouse is about performance and accessibility. Percy is about visual changes. Vale is about style, tone, and grammar. Those are useful. They just do not answer a basic operational question: "Do all the places where we describe this plan still agree with each other?"

LaunchLint treats that as a first-class problem.

The pipeline is straightforward:

- Crawl the target URLs with Playwright so JS-rendered pages, tabs, and accordions are handled like a real user session.
- Extract verifiable claims from each surface with an LLM, keeping provenance like source URL, subject, type, and temporal context.
- Normalize trivial equivalents deterministically before the model has to reason about them.
- Compare claims at the topic level instead of naive pairwise text matching.
- Return a report with contradictions, coverage gaps, severity, exact quotes, and recommendations.

That middle normalization step matters more than it sounds. If one page says "$49/mo" and another says "$49/month," you do not want to burn model calls deciding whether those are the same. The repo handles a lot of that up front: prices, units, numbers, and similar plan-language variants. Then the model is used where semantic judgment is actually required.

The comparison stage also matters. A lot of quick implementations end up doing pairwise comparisons between every claim on every page, which gets noisy and expensive fast. The core engine in `truth-mcps` resolves related claims into topics and compares them cluster by cluster. That makes the report much closer to how a human would review a launch: not "this sentence differs from that sentence," but "all the claims about the Pro plan seat limit do not agree."

### MCP makes this a natural fit

Without MCP, this kind of audit usually becomes either a standalone CLI with a lot of flags, or a dashboard you have to log into and learn. MCP changes the interaction model. You add the server once, then ask your agent something plain-English like: "Lint these pages for consistency: pricing, docs, changelog."

That matters because the job itself is agent-shaped. It starts with URLs. It requires crawling, extraction, comparison, and summarization. And the ideal user experience is conversational: investigate this launch, compare these surfaces, drill into this conflict, explain what should be fixed first.

A minimal config looks like this:

```json
{
  "mcpServers": {
    "launchlint": {
      "command": "npx",
      "args": ["mcp-server-launchlint"],
      "env": { "ANTHROPIC_API_KEY": "sk-ant-..." }
    }
  }
}
```

After that, your agent can call the server directly. If you prefer OpenAI, the repo also supports that via environment variables.

### A worked example

Say you audit three URLs:

- `https://acme.com/pricing`
- `https://help.acme.com/billing-and-plans`
- `https://acme.com/changelog`

In the sample output, LaunchLint scanned 3 surfaces, extracted 34 claims, and found 4 conflicts. Two were critical contradictions.

One conflict was about the Pro plan seat limit. The pricing page said "Up to 10 team members." The help docs said "The Pro plan supports up to 15 collaborators." That is not a wording issue. That is a real operational contradiction with direct customer impact.

Another conflict was about API limits. The changelog announced "15,000 API calls per month," but the pricing page still showed 10,000. That kind of mismatch is exactly what happens after a launch where one artifact gets updated and another gets missed.

The report does not stop at "these differ." It gives you the topic, severity, exact quotes, explanation, and a recommendation like "Verify the actual enforced limit in your billing system" or "Update the pricing page if the change shipped." That makes it usable for PMM, support, or a founder doing a pre-launch pass without needing to manually diff pages.

### Under the hood

There is enough engineering discipline under the hood to make this more than a prompt wrapped in a script. The repo uses Playwright for crawling, structured logging, SSRF protections on fetch/navigation, prompt-injection protections around extracted content, and a tested core shared by all four servers. At the time of writing, the monorepo includes 159 tests and GitHub Actions CI.

The broader point is that SaaS teams already have tooling for code quality, visual quality, and writing quality. What is missing is factual consistency across surfaces.

That gap gets larger as companies add more pages, more launches, more plan changes, more help articles, and more people touching the product story.

If that sounds familiar, you can try the repo here: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)
