# LaunchLint — Concept

## What it does

LaunchLint crawls 2-10 customer-facing URLs, extracts every specific verifiable claim from each page (prices, limits, feature names, dates, policies), normalizes them into comparable topics, and finds where the surfaces disagree with each other. It outputs a conflict report with severity, exact text from each surface, and a repair recommendation.

## Why it exists

Every SaaS company has claim inconsistency across surfaces. It happens because:

1. Different teams own different surfaces. PMM owns the marketing site. Docs team owns the help center. Product owns the changelog. Engineering owns the API docs. Nobody owns "cross-surface consistency."
2. Changes cascade unevenly. A pricing change gets updated on the pricing page, but the help article about plans gets missed. The changelog announces a new limit, but the pricing page isn't updated.
3. There is no tool for this. QA tests code behavior. Docs tools check grammar. Visual regression checks pixels. Content governance checks brand. None of them compare what Surface A says against what Surface B says about the same topic.

The result: customers find the inconsistencies first, via support tickets, social media posts, or churn.

## How it works

### Step 1: Crawl

Each URL is loaded in a headless Playwright browser. JavaScript is rendered. The page waits for `networkidle` (all XHR/fetch calls complete). Full text content and HTML are extracted. This handles SPAs, dynamic pricing tables, and JS-rendered feature grids.

### Step 2: Extract claims

The full text of each page is sent to an LLM with a structured extraction prompt. The LLM is asked to find every specific, verifiable assertion — not marketing fluff. Examples of what it extracts:

- "Pro plan includes up to 10 team members" → type: `limit`, topic: `pro-plan-seats`
- "$49/month" → type: `price`, topic: `pro-plan-price`
- "SOC 2 Type II certified" → type: `feature`, topic: `soc2-certification`
- "14-day free trial" → type: `policy`, topic: `free-trial-duration`

Each claim gets a normalized `topic` string for cross-surface matching.

### Step 3: Resolve entities

"Pro plan" on the pricing page may be called "Professional tier" in the help docs and "pro_plan" in the API docs. The entity resolver uses string similarity and LLM-assisted matching to group these as the same entity.

Important: "unlimited" and "up to 50GB" are NOT resolved as the same — that's a conflict, not a naming difference.

### Step 4: Compare

For each topic that has claims from 2+ surfaces, the comparator classifies the relationship:
- **Consistent:** Both say the same thing in different words
- **Contradictory:** They disagree on a fact (different number, different feature name)
- **One is vaguer:** One surface is specific ("10 seats"), the other is vague ("multiple team members")
- **Missing coverage:** One surface mentions a topic, another surface where it should appear doesn't

### Step 5: Score severity

| Severity | When |
|----------|------|
| Critical | Price mismatch, limit mismatch, feature exists on one surface but explicitly denied/absent on another |
| Warning | Name inconsistency ("Pro" vs "Professional"), vague vs specific on same limit |
| Info | Wording differences that don't change the factual content |

Surface importance also factors in: a conflict between the pricing page and help docs is more severe than between a deep blog post and the changelog.

### Step 6: Report

Output is a structured JSON `AuditReport` and optionally a Markdown summary. Each conflict includes:
- The topic
- The exact text from each surface
- Severity classification
- A human-readable explanation of the conflict
- A repair recommendation

## Who uses it and when

**Primary buyer: Product Marketing Manager.** Trigger: about to launch a feature, pricing change, or rebrand. Uses it to verify all surfaces are consistent before the launch goes live.

**Secondary buyer: Founder / solo operator.** Trigger: just shipped something, wants a quick sanity check. Uses it post-launch to catch things that slipped through.

**Tertiary buyer: Support lead.** Trigger: pattern of "your website says X but the product does Y" tickets. Uses it to identify which surfaces are wrong.

**Frequency:** 2-4x per month at active SaaS companies. Episodic at smaller companies (launch-driven). This is the biggest retention risk — it's not a daily tool.

## What makes it different from adjacent tools

| Tool | What it does | What it misses |
|------|-------------|----------------|
| Lighthouse | Performance, accessibility, SEO audit of a single page | Cross-page claim consistency |
| LaunchProof | Single-URL quality scoring (clarity, trust, UX, conversion) | Doesn't compare multiple surfaces against each other |
| Percy / Chromatic | Visual regression — did the pixels change? | Whether marketing claims match across pages |
| Vale / Acrolinx | Docs grammar, tone, terminology consistency | Whether docs match the pricing page |
| VisualPing | Page change detection | Doesn't classify whether changes affect claims |
| Launch checklists (Notion templates) | Did you do each task? | Whether the things you published actually agree |

LaunchLint is the only tool that answers: "Do these 5 surfaces agree with each other about the same topics?"

## Technical challenges

1. **Claim extraction quality.** The entire product depends on the LLM correctly identifying specific, verifiable claims and ignoring marketing fluff. If "best-in-class analytics" gets extracted as a claim, the comparator will waste time on it. The extraction prompt must be very specific.

2. **Topic normalization.** Matching "Pro plan seat limit" on page A with "Professional tier: maximum collaborators" on page B requires semantic understanding. Simple string matching won't work. This is where entity resolution gets hard.

3. **JavaScript-rendered pages.** Many SaaS pricing pages use React/Vue with dynamic components (toggle between monthly/annual, expandable feature lists). Playwright must wait for full render and interact with toggles to see all content.

4. **Noise filtering.** A pricing page has 50+ individual claims. Most are consistent across surfaces. The report must surface the 3-5 real conflicts without drowning the user in noise.

5. **Confidence calibration.** The comparator must distinguish between real conflicts and different-but-compatible wording. "Up to 10 team members" and "supports 10 seats" are consistent. "Up to 10 team members" and "up to 15 collaborators" is a conflict. This requires judgment.

## UX challenges

1. **Report overload.** If the tool finds 40 claims and 15 conflicts, the user won't read it. Prioritization and severity filtering are essential.

2. **Trust.** Users won't act on findings they don't trust. Every conflict must show the exact source text from each surface so the user can verify.

3. **Actionability.** "These two surfaces disagree" is useless without "here's which one to change and how." Recommendations must be specific.

4. **Onboarding.** Users need to know which URLs to provide. If they give 2 marketing pages from the same section, there's nothing to compare. The tool needs to guide URL selection.

## Risks

- **Product risk:** False positive rate above ~15% kills trust. Users will stop reading reports.
- **Technical risk:** LLM claim extraction is non-deterministic. Same page may produce slightly different claims on re-run.
- **Adoption risk:** Episodic use (only at launches) limits retention. Need to find recurring triggers.
- **Legal/privacy risk:** Low. Crawling public pages only.

## Acceptance criteria for MVP

1. Can crawl and extract claims from at least 3 distinct URLs
2. Identifies conflicts between surfaces on the same topic (e.g., plan limits, feature availability)
3. Each conflict has a severity rating (critical, warning, info)
4. Report includes the exact text from each surface that conflicts
5. Report includes a repair recommendation for each conflict
6. Total processing time under 3 minutes for 5 URLs
7. Handles pages requiring JavaScript rendering
8. Identifies stale dates (e.g., "Updated January 2024" on a current page)
9. Output is valid JSON matching the AuditReport schema
10. Markdown output is readable in a terminal

## What it does NOT do

- Does not check whether claims are true (only whether surfaces agree)
- Does not crawl authenticated pages
- Does not compare against billing systems (that's PlanTruth)
- Does not check screenshots for staleness (that's DemoDrift)
- Does not monitor continuously (run it manually or via CI)
- Does not store history or track changes over time
- Does not generate fix content — only identifies problems and recommends what to fix
