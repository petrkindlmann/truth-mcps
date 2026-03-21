# Reddit Post — Final

## Title
We kept finding inconsistencies between our pricing page and help docs, so I built a tool for it

## Post
We kept running into the same boring but expensive problem: the app was fine, but the surfaces around it disagreed.

The clearest example was stuff like this: pricing says "10 team members", help docs say "15 collaborators", changelog says something else again. Different people updated different pages on different schedules, and nobody owned the final "does this all still agree?" check.

I realized none of the tools we already used were meant to catch this. QA tests behavior. Lighthouse checks performance/accessibility. Percy checks visuals. Vale checks writing. None check whether your pricing page, docs, and changelog still agree on the same facts.

So I built truth-mcps. The main server is LaunchLint: you give it a few URLs, it crawls them, extracts claims, and flags contradictions with exact quotes and recommendations. Repo is here if anyone wants to poke holes in it: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)

Curious whether other SaaS teams run into this too, or if this is a very specific pain I've overfit on.

## Assets
- Attach exactly one image: the strongest contradiction, not a product collage
- First comment: paste one short JSON conflict block as proof
