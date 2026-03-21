# Reddit Post (r/SaaS) — proof-first version

## Title
We kept finding inconsistencies between our pricing page and help docs, so I built a small MCP server for it

## Post
The recurring example was stuff like this: pricing says "10 team members", help docs say "15 collaborators", and the changelog still reflects a different version of the truth. The app itself might be correct, but the customer-facing surfaces drift.

I realized none of the tools we already use were meant to catch this. QA tests behavior. Lighthouse checks performance/accessibility. Percy checks visuals. Vale checks writing style. None check whether the facts across surfaces still agree.

So I built `truth-mcps`. The main server is LaunchLint: give it a few URLs, it crawls them, extracts claims, and flags contradictions with exact quotes and recommendations. There are also smaller servers for stale screenshots, pricing/Stripe mismatches, and outdated help-center articles.

Repo: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)

Still early. It needs public pages, can take a bit to run, and I'm sure there are edge cases. But it already feels more useful than manually cross-checking launch surfaces.

Would genuinely love feedback on whether this is useful or too niche.

## Assets
- [SCREENSHOT: the single strongest contradiction — one pricing quote vs one docs quote, highlighted]
- Optional comment: "happy to share the raw output if useful"
