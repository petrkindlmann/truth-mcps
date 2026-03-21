# Twitter/X Thread — proof-first version

## Tweet 1
Your pricing page says "10 team members". Your help docs say "15 collaborators". Your changelog says something else. This is one of the most common SaaS launch bugs, and customers find it before teams do.

[IMAGE: side-by-side contradictory quotes from two pages]

## Tweet 2
Existing tools do not catch it. Lighthouse checks performance. Percy checks visuals. Vale checks writing. None check whether all your customer-facing surfaces still agree on the same facts.

## Tweet 3
We built truth-mcps for that. LaunchLint crawls a few URLs, extracts factual claims, normalizes obvious equivalents, and flags contradictions across surfaces.

## Tweet 4
Example output from one audit: 3 surfaces scanned, 34 claims extracted, 4 conflicts found.

[IMAGE: LaunchLint JSON summary]

## Tweet 5
One critical conflict: pricing page said "Up to 10 team members". Help docs said "The Pro plan supports up to 15 collaborators".

## Tweet 6
Another: changelog announced "15,000 API calls/month", while pricing still said "10,000".

## Tweet 7
Try it with: npx mcp-server-launchlint

Repo: github.com/petrkindlmann/truth-mcps
Built with MCP + Playwright + Claude. cc @AnthropicAI
