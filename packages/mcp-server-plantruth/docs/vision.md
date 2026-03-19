# PlanTruth — Vision

## Ideal end-state

Every SaaS company runs PlanTruth after every pricing change. It connects to their billing provider and compares against every surface that mentions plans — pricing page, help docs, API docs, in-app plan selector, sales decks, onboarding emails. Conflicts get routed to the right team via Slack or Linear.

## Non-goals

- Not a pricing optimization tool. Paddle/Price Intelligently tells you what to charge. PlanTruth checks if what you say you charge is consistent everywhere.
- Not a billing system. Stripe handles billing. PlanTruth checks if your surfaces match what Stripe enforces.
- Not a feature flag manager. LaunchDarkly manages entitlements. PlanTruth checks if descriptions of entitlements match reality.
- Not a competitive pricing tracker.

## Future extensions

- Feature flag integration (LaunchDarkly, Statsig) for entitlement source of truth
- In-app plan selector crawling via Playwright
- API docs rate limit extraction
- Sales deck and proposal scanning (PPTX upload)
- Multi-currency and regional pricing support
- Historical tracking of plan description changes over time
- Recurly, Chargebee, Paddle billing provider integrations
- Onboarding email plan reference checking
- Webhook/Slack alerts when pricing page changes are detected
