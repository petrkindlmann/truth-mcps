# Portfolio Overview

## Category

Business-surface truth auditing. Detecting inconsistencies across customer-facing surfaces.

## The insight

Every SaaS company has multiple surfaces that describe the same things: pricing pages, help docs, marketing sites, changelogs, onboarding flows, sales decks, API docs. These surfaces are maintained by different teams on different schedules. They diverge. Nobody detects it systematically.

QA tests code. Docs tools check grammar. Visual regression checks pixels. Nothing checks whether the pricing page and the help center agree on what the Pro plan includes.

## Products

### Ship now (standalone MCPs)

**LaunchLint** — Lint a launch across 3+ URLs. Find where surfaces disagree.
Core value: "Your pricing page says 10 seats. Your docs say 15. Your changelog says unlimited."

**DemoDrift** — Find stale product screenshots on marketing pages.
Core value: "Your homepage hero shows the UI from before the Q3 redesign."

**PlanTruth** — Check plan consistency across pricing page, docs, and billing.
Core value: "Help docs say 10 seats. Stripe enforces 15. Pricing page says 15."

**SupportTruth** — Find help articles that no longer match the product.
Core value: "47 of 340 articles reference the old plan name."

### Ship later (agent skills)

**ExpectationGap** — Compare landing page promises vs. real signup experience.
**ProofGraph** — Map marketing claims to supporting evidence, score proof strength.

### Deferred

**PromiseLedger** — Track all company promises, verify if reality supports them.
Ships when promise extraction accuracy is proven.

### Absorbed as modes

**ClaimDiff** → tool inside LaunchLint (`compare_claims`)
**ScopeGhost** → tool inside PromiseLedger
**RequirementDecay** → tool inside PromiseLedger

## Ship order

1. LaunchLint (builds entire shared core)
2. DemoDrift (adds vision comparison, highest viral potential)
3. PlanTruth (adds billing integration, highest pain intensity)
4. SupportTruth (adds KB crawling at scale, strongest recurring use)
5. Skills (ExpectationGap, ProofGraph)

## Shared core

All MCPs share: page crawler, claim extractor, semantic comparator, entity resolver, severity scorer, report generator. Internal package, not published.

## Not building

- SaaS dashboard or web app
- User accounts or billing
- Hosted infrastructure
- CI/CD (add later)
- Docker (just npx)
