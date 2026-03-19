# Naming & Positioning

## Repo name

`truth-infrastructure`

Not branded. Descriptive. Works as a GitHub org or monorepo name.

## Product names (frozen)

| Name | Keep? | Why it works |
|------|-------|-------------|
| LaunchLint | Yes | "Lint" = automated error-finding. Developers get it instantly. |
| DemoDrift | Yes | "Drift" implies gradual staleness. Memorable. |
| PlanTruth | Yes | Says exactly what it does. No ambiguity. |
| SupportTruth | Yes | Clear buyer (support) + clear function (truth-checking). |
| ExpectationGap | Yes | Intuitive problem statement. |
| ProofGraph | Yes | Implies structure. Sounds technical enough for the buyer. |

## Positioning: what we say vs. what we don't say

### Say

- "Find inconsistencies across your pricing page, docs, and changelog"
- "Check if your help articles still match your product"
- "Find stale screenshots on your marketing site"
- "Does your pricing page match your billing system?"

### Don't say

- "Truth infrastructure platform" (nobody searches for this)
- "Cross-surface business truth auditing" (category language, not buyer language)
- "Promise integrity engine" (too abstract)
- "AI-powered consistency layer" (means nothing to a PMM)

## Buyer language mapping

People don't say "truth drift." They say:

| What they actually say | Which MCP solves it |
|-----------------------|-------------------|
| "Our pricing page is wrong" | PlanTruth |
| "Help docs are outdated" | SupportTruth |
| "Screenshots are from the old design" | DemoDrift |
| "Did we update everything for the launch?" | LaunchLint |
| "The signup flow doesn't match the landing page" | ExpectationGap |
| "Where's the proof for that claim?" | ProofGraph |

## "What this is NOT" positioning

Critical for each README. Without this, people will confuse these with existing tools.

| MCP | Is NOT |
|-----|--------|
| LaunchLint | Not a launch checklist. Not visual regression. Not docs linting. Not a website audit. |
| DemoDrift | Not visual regression (Percy). Not screenshot automation (Testmo). Not pixel diffing. |
| PlanTruth | Not pricing strategy (Paddle). Not billing infra (Stripe). Not feature flags (LaunchDarkly). |
| SupportTruth | Not docs QA (Vale). Not KB analytics (Document360). Not a chatbot. |

## GitHub presentation checklist (per MCP)

From day 1, each MCP repo/package needs:

- [ ] Clear name in package.json
- [ ] One-line description (completes "I need to ___")
- [ ] Problem section (2-3 sentences, specific)
- [ ] Who it's for (3 bullets)
- [ ] Quickstart (copy-paste-run)
- [ ] Example output (JSON block)
- [ ] Tool table (name, description, input)
- [ ] "What this is NOT" section
- [ ] Current limitations (honest)
- [ ] Roadmap link

Later (after first working version):

- [ ] Demo GIF/screenshot in README
- [ ] Comparison table vs. adjacent tools
- [ ] "Why this exists" section
- [ ] GitHub topics/tags
- [ ] MCPMarket listing
