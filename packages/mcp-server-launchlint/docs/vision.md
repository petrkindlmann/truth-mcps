# LaunchLint — Vision

## Ideal end-state

LaunchLint becomes the standard pre-launch and post-change check for SaaS companies. Every pricing change, feature launch, or rebrand triggers a LaunchLint run. Teams integrate it into CI or Slack workflows so no launch ships with cross-surface inconsistencies.

## Non-goals

- Not a content creation tool. It finds problems, it doesn't write copy.
- Not a brand compliance tool. It doesn't check logos, colors, or tone of voice.
- Not a monitoring/uptime tool. It checks content consistency, not whether pages are online.
- Not a replacement for QA. It doesn't test product functionality.

## Future extensions

- **Billing API integration:** Compare what surfaces say against what Stripe/Recurly actually enforces (currently done by PlanTruth — may merge).
- **In-app flow crawling:** Check onboarding tooltips, plan selector, and settings pages.
- **Email/sequence analysis:** Audit onboarding emails and lifecycle sequences for consistency.
- **Scheduled runs:** Recurring audits with Slack/email alerts on new conflicts.
- **Historical tracking:** See how consistency changes over time.
- **CI integration:** GitHub Action that runs LaunchLint on PRs that touch pricing or docs pages.
