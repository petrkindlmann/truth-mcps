# Twitter/X Thread — Final (with image pairing)

## Tweet 1
Your pricing page says "10 team members". Your help docs say "15 collaborators". Your changelog says something else. This is one of the most common SaaS launch bugs, and customers usually find it first.

Image: [side-by-side contradiction crop]

## Tweet 2
Existing tools do not catch it. Lighthouse checks performance. Percy checks visual diffs. Vale checks writing. None check whether your customer-facing surfaces still agree on the same facts.

Image: [simple comparison graphic: Lighthouse / Percy / Vale / LaunchLint]

## Tweet 3
We built truth-mcps for that. LaunchLint crawls a few URLs, extracts factual claims, normalizes obvious equivalents, and flags contradictions across surfaces.

Image: [repo graphic or tool diagram]

## Tweet 4
Example audit: 3 surfaces scanned, 34 claims extracted, 4 conflicts found.

Image: [report summary screenshot]

## Tweet 5
One critical conflict: pricing page said "Up to 10 team members". Help docs said "The Pro plan supports up to 15 collaborators".

Image: [single conflict block screenshot]

## Tweet 6
Another: changelog announced "15,000 API calls/month", while pricing still said "10,000". Same product, different truths.

Image: [second conflict screenshot or highlighted changelog/pricing crop]

## Tweet 7
Try it with: npx mcp-server-launchlint

Repo: github.com/petrkindlmann/truth-mcps
Built with MCP + Playwright + Claude. cc @AnthropicAI

Image: [terminal snippet or clean repo screenshot]
