# SupportTruth — Vision

## Ideal end-state

SupportTruth runs continuously. After every product release, it flags which help articles are now inaccurate. Support ops sees a prioritized update queue in Slack. Article accuracy becomes a metric tracked alongside CSAT and ticket volume.

## Non-goals

- Not a KB creation tool. It finds inaccurate articles. Your team writes the fixes.
- Not an auto-writer for articles.
- Not a chatbot or customer-facing tool.
- Not a ticket classification system.
- Not docs QA (grammar/tone). That's Vale or Acrolinx.
- Not KB analytics (traffic/helpfulness). That's Document360 or Zendesk Guide.

## Future extensions

- Zendesk/Intercom/Freshdesk API integration for direct article access and real traffic data
- Macro and email template auditing
- Chatbot answer auditing (Intercom, Ada decision trees)
- Continuous monitoring with Slack/webhook alerts on new issues
- Integration with product release notes to auto-trigger post-release audits
- Screenshot visual comparison within articles (using DemoDrift's visual comparator)
- Per-agent knowledge accuracy scoring
- Integration with ticketing systems to correlate inaccurate articles with ticket spikes
