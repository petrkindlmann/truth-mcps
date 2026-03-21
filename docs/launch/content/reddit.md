# Reddit Post (r/SaaS or r/startups)

## Title
We kept finding inconsistencies between our pricing page and help docs, so I built an MCP server to check them

## Post
We kept running into the same annoying problem: the pricing page would say one thing, the help docs would say another, and the changelog would say a third version.

A real example of the kind of thing I mean: pricing says "Up to 10 team members," help docs say "15 collaborators," changelog says "Pro now includes unlimited seats." Nobody did anything obviously wrong. Different pages just got updated on different schedules.

Existing tools did not really help. QA tests product behavior. Lighthouse checks performance/accessibility. Vale checks writing. Percy checks visual changes. None of those answer: "Do these pages agree on what the Pro plan actually includes?"

So I built `truth-mcps`, a small set of MCP servers for this. The flagship one is `LaunchLint`: you give it a few URLs and it crawls them, extracts factual claims, and returns a report with conflicts, exact quotes, severity, and suggested fixes. There are also separate servers for stale screenshots, pricing/Stripe mismatches, and outdated help-center articles.

It is open source: [github.com/petrkindlmann/truth-mcps](https://github.com/petrkindlmann/truth-mcps)

Still early, and there are real limitations: public pages only for now, some false positives are possible, and long audits are not instant. But it has already felt more useful than another checklist.

Curious if other SaaS teams run into this too, or if this is too niche. Feedback very welcome.
