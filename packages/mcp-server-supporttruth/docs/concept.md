# SupportTruth — Concept

## What it does

SupportTruth crawls a help center, extracts testable claims from each article (references to plan names, prices, feature names, UI locations, workflows, and policies), compares them against current reference surfaces (pricing page, live product), and produces a prioritized list of articles that contain outdated or incorrect information.

## Why it exists

Every knowledge base vendor (Document360, KnowledgeOwl, HeroThemes, HelpDocs) publishes guides on "how to audit your knowledge base." They all say the same thing: do it quarterly, check each article for accuracy, update what's wrong. They all acknowledge it's painful: a human reviewing 340 articles for factual accuracy takes 40+ hours and catches maybe 60% of issues.

The specific triggers that make articles go stale:

1. **Product redesign.** Feature moved, button renamed, navigation restructured. Every article that describes the old UI is now wrong.
2. **Pricing change.** Plan renamed, price increased, limits changed. Every article that references the old plan is wrong.
3. **Feature removal or restructuring.** A feature was renamed from "Insights" to "Analytics." Every article that says "click on Insights" is now confusing.
4. **Policy change.** Refund policy changed from 30 days to 14 days. The help article about refunds is now wrong.

The pain is compounded because:
- KB articles are written once and rarely revisited unless someone complains
- The articles with the most impact (highest traffic) are often the oldest
- Support agents use KB articles as macros/references — wrong articles cause wrong answers
- Customers who follow incorrect self-service instructions generate escalation tickets

Userpilot documented this explicitly: "This specific pain point happens when you redesign your tool but forget to update the documentation." Intercom and Zendesk both acknowledge outdated help content as a top driver of support friction.

No existing tool automatically compares KB article content against current product state. KB analytics (Document360) measure traffic and helpfulness ratings but not factual accuracy. KB audit processes (KnowledgeOwl, HeroThemes) are manual checklists.

## How it works

### Step 1: Discover articles

Starting from the help center root URL, the crawler discovers article URLs via:
1. `sitemap.xml` (if available — most help centers have one)
2. Navigation/category structure (follow links in the help center nav)
3. Category pages (list pages that link to individual articles)

The crawler respects robots.txt and limits crawl depth. It collects article URLs up to `max_articles` (default 50 for MVP, to manage LLM costs).

### Step 2: Crawl and extract article content

Each article URL is loaded in Playwright. The main article content is extracted (excluding nav, footer, sidebar). Article title is captured.

### Step 3: Extract testable claims

For each article, the LLM identifies specific testable assertions:

- **Plan references:** "If you're on the Pro plan..." → checks if "Pro" is still a valid plan name
- **Price references:** "The Business plan costs $99/month" → checks against pricing page
- **Feature names:** "Click on Insights in the sidebar" → checks if "Insights" still exists or was renamed
- **UI locations:** "Go to Settings > Team Management" → checks if this navigation path exists
- **Workflow steps:** "Click Export, then select CSV" → checks if this sequence still works
- **Policy references:** "You can cancel within 30 days for a full refund" → checks against policy page

Not every sentence is testable. "We recommend organizing your team into projects" is advice, not a verifiable claim. The extractor filters for specificity.

### Step 4: Compare against reference surfaces

Claims are compared against:

- **Pricing page** (if URL provided): plan names, prices, limits, features. If the article says "Pro plan" but the pricing page shows "Growth," that's a `wrong-plan-name` issue.
- **Live product** (if URL provided): feature existence, UI locations. If the article says "click Insights in the sidebar" but the product has "Analytics" in the sidebar, that's a `wrong-feature` issue.

For MVP, comparison is primarily against the pricing page (structured data extraction). Product URL comparison is best-effort — the tool can verify feature names and navigation labels but cannot walk complete workflows.

### Step 5: Classify issues

| Issue type | What it means | Severity |
|-----------|--------------|----------|
| `wrong-plan-name` | Article references a plan name that was changed | Critical (causes confusion at upgrade/billing) |
| `wrong-price` | Article states a price that doesn't match pricing page | Critical (causes trust issues and refund requests) |
| `wrong-feature` | Article references a feature that was renamed or removed | Warning to Critical (depends on whether feature exists at all) |
| `stale-screenshot` | Article contains a screenshot that likely shows old UI | Warning |
| `removed-feature` | Article describes a feature/button/location that no longer exists | Critical (users can't complete the described task) |
| `wrong-steps` | Article describes a workflow that changed (different menu, different steps) | Warning (feature exists but steps are wrong) |

### Step 6: Estimate traffic and prioritize

Traffic estimation heuristic (since we can't access real analytics in MVP):
- **High:** Linked from help center homepage or main navigation, common/generic title ("Getting Started," "Billing," "Export Data")
- **Medium:** Linked from category pages, specific but common topic
- **Low:** Deep in category hierarchy, niche topic

Priority = traffic × severity. A high-traffic article with a critical issue is top priority. A low-traffic article with an info-level issue is bottom.

### Step 7: Report

Output is an array of `ArticleAudit` objects sorted by priority, each containing:
- Article URL and title
- Estimated traffic level
- Overall severity (worst issue in the article)
- List of specific issues with: type, severity, what the article says, what the current truth is, and detail

## Who uses it and when

**Primary buyer: Head of Support / Support Ops Manager.** Trigger: quarterly KB review, rising ticket volume, post-product-release. Uses it to produce a prioritized update queue for the docs team.

**Secondary buyer: Docs/Content Manager.** Trigger: product redesign, pricing change. Uses it to find exactly which articles need updating after a change.

**Tertiary buyer: Product Manager.** Trigger: about to ship a breaking change. Uses it to assess which help articles will break and loop in the docs team.

**Frequency:** Weekly or monthly for monitoring. Intensive after product releases. This is the strongest recurring use case in the portfolio.

## What makes it different from adjacent tools

| Tool | What it does | What it misses |
|------|-------------|----------------|
| Document360 / KnowledgeOwl | KB analytics (traffic, helpfulness ratings) | Whether article content is factually accurate |
| Vale / Acrolinx | Grammar, tone, terminology consistency | Whether feature names and prices in articles match the product |
| Manual quarterly audit | Human reviews each article | Takes 40+ hours, catches ~60%, happens late |
| Zendesk / Intercom built-in | Article versioning and feedback | No automated accuracy checking against product |

SupportTruth is the only tool that answers: "Which of my help articles say things that are no longer true?"

## Technical challenges

1. **Article discovery.** Help centers use diverse platforms (Zendesk Guide, Intercom Articles, Freshdesk, custom builds, GitBook, ReadMe). Each has different URL structures, sitemaps, and navigation patterns.

2. **Content extraction.** Extracting the main article content (excluding nav, sidebar, related articles, footer) requires understanding each help center's HTML structure.

3. **Scale and cost.** A help center with 500 articles × LLM calls for each = significant API cost. MVP limits to 50 articles per run, but production use needs efficiency (batching, caching, incremental audits).

4. **Product truth verification.** Checking "click Insights in the sidebar" requires actually navigating the product and checking if "Insights" appears in the sidebar. This is product-specific and fragile.

5. **Evolving article formats.** Articles contain a mix of text, screenshots, embedded videos, code blocks, callout boxes. The extractor must focus on testable prose and not get confused by code examples or supplementary content.

## UX challenges

1. **Volume management.** If 47 of 340 articles have issues, the report must be clearly prioritized. Users need "fix these 10 first" not "here are all 47."

2. **Integration with update workflow.** Finding stale articles is step 1. The user then needs to update them, which happens in Zendesk/Intercom/their CMS. The report should link directly to each article for editing.

3. **Ongoing monitoring.** The highest value is "after every release, tell me which articles broke." This requires tracking what changed between runs, which is out of MVP scope but critical for retention.

## Risks

- **Product risk:** If claim extraction from article prose is inaccurate, false positives waste the support team's time.
- **Technical risk:** Help center platform diversity makes robust crawling hard.
- **Adoption risk:** Low — clear recurring use case and clear buyer. Strongest adoption signal in the portfolio.
- **Trust risk:** Support teams deal with accuracy every day. They'll quickly spot bad results and lose trust.
- **Legal/privacy risk:** Crawling public help centers is fine. Some companies have internal-only KB articles behind auth — not supported in MVP.

## Acceptance criteria for MVP

1. Discovers and crawls at least 20 articles from a standard help center (Zendesk, Intercom, or generic HTML)
2. Extracts testable claims from article text (plan names, prices, feature names, UI locations)
3. Compares plan-related claims against a pricing page URL
4. Classifies issues by type (wrong-plan-name, wrong-price, wrong-feature, removed-feature, wrong-steps)
5. Assigns severity per issue
6. Estimates article traffic using link-depth heuristic
7. Outputs a prioritized article list sorted by traffic × severity
8. Top-priority list shows the 10 most urgent articles to update
9. Each issue includes what the article says and what the current truth is
10. Processes 50 articles in under 15 minutes

## What it does NOT do

- Does not access Zendesk/Intercom APIs directly (crawls public help center URLs)
- Does not audit support macros, email templates, or chatbot flows
- Does not check screenshots within articles for staleness (use DemoDrift for that)
- Does not auto-fix articles
- Does not track changes between runs
- Does not provide real traffic data (uses heuristic)
- Does not process more than 50 articles per run in v0.1
