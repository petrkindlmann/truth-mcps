# Reddit Post — Final Version

## Title
We kept finding inconsistencies between our pricing page and help docs, so I built a tool for it

## Post
We kept hitting the same problem: the app was fine, but the pages around it were inconsistent.

Example: pricing says "10 team members", help docs say "15 collaborators", changelog says something else again. Nobody was being careless. Different surfaces were just updated by different people at different times.

I realized none of the tools we already use were meant to catch this. QA tests behavior. Lighthouse checks performance/accessibility. Percy checks visuals. Vale checks writing. None answer: do these pages still agree on what the plan actually includes?

So I built truth-mcps. The main server is LaunchLint: you give it a few URLs, it crawls them, extracts claims, and flags contradictions with exact quotes and recommendations. There are also separate tools for stale screenshots, pricing/Stripe mismatches, and outdated help-center articles.

Repo: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)

Still early. Public pages only for now, some edge cases will exist, and long audits are not instant. But it already feels more useful than manually cross-checking launch surfaces.

## Assets
- [Attach only one screenshot: the single clearest contradiction]
- [Optional first comment: paste one short conflict JSON object as proof]
