# Twitter/X Thread

## Tweet 1
One of the most common SaaS launch bugs is not in the code. It is this: pricing page says "10 team members," help docs say "15 collaborators," and the changelog says something else entirely. Customers find it first.

## Tweet 2
Existing tools do not catch this. Lighthouse checks performance and accessibility. Percy checks pixels. Vale checks style and wording. None check whether your pricing page, docs, changelog, and billing system agree on the same facts.

## Tweet 3
truth-mcps is a set of MCP servers that crawl your pages, extract factual claims, normalize obvious equivalents, and flag contradictions across surfaces before customers hit them.

## Tweet 4
Example from LaunchLint: 3 URLs scanned, 34 claims extracted, 4 conflicts found. One critical issue: pricing page says "Up to 10 team members." Help docs say "The Pro plan supports up to 15 collaborators."

## Tweet 5
Another conflict: changelog says "Pro now includes 15,000 API calls/month" while pricing still says 10,000. Output includes severity, exact quotes, source URLs, explanation, and what to verify or update.

## Tweet 6
Try it with: npx mcp-server-launchlint

Then ask your agent: "Lint these pages for consistency: https://acme.com/pricing, https://help.acme.com/billing, https://acme.com/changelog"

## Tweet 7
Repo: github.com/petrkindlmann/truth-mcps

If you are building with MCP or using @AnthropicAI tools to audit websites, I would love to hear what contradictions you would want this to catch.
