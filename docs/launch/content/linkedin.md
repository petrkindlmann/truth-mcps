# LinkedIn Post

After every pricing change, someone updates the pricing page and someone forgets the help docs.

Then support gets the ticket: "Your website says 10 seats, but your billing page says 15."
Then PMM gets pulled in.
Then trust takes a small hit that did not need to happen.

This kind of cross-surface drift is boring, common, and expensive. Pricing pages, help centers, changelogs, onboarding flows, and billing systems are maintained by different people on different timelines. There is rarely a system that checks whether they still agree.

We built `truth-mcps` for that. It is an open-source set of MCP servers that audits SaaS customer-facing surfaces for factual consistency. The flagship server, LaunchLint, crawls a few URLs and returns a report with exact quotes, severity, explanations, and recommendations.

Example output from one sample audit: 3 surfaces scanned, 34 claims extracted, 4 conflicts found. One critical conflict: pricing page says "Up to 10 team members" while help docs say "The Pro plan supports up to 15 collaborators."

If you own launch messaging, pricing updates, or help-center accuracy, I would love your feedback: github.com/petrkindlmann/truth-mcps
