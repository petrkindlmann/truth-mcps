# Content Brief for ChatGPT

You are writing launch content for truth-mcps — a set of 4 MCP (Model Context Protocol) servers that find inconsistencies across SaaS customer-facing surfaces.

## What these tools do

These are MCP servers — tools that AI agents (Claude, GPT, etc.) can call. A user adds them to their MCP config, then asks their AI agent to audit their website. The tools crawl pages, extract verifiable claims via LLM, and find where surfaces disagree.

### The 4 products

**LaunchLint** (flagship)
- Audits 2-10 URLs for cross-surface claim consistency
- Example: your pricing page says "10 team members", your help docs say "15 collaborators", your changelog says "unlimited for Pro"
- Input: paste 3+ URLs. Output: conflict report with severity, exact quotes, recommendations.
- Buyer: PMMs preparing launches, founders shipping solo, support leads investigating confusion tickets
- Tagline: "Find inconsistencies across your pricing page, docs, and changelog before your customers do."

**DemoDrift**
- Finds stale product screenshots on marketing pages
- Compares marketing screenshots against live product UI using vision AI
- Example: your homepage hero shows the UI from before the Q3 redesign
- Buyer: PMMs after redesigns, content leads, founders who know screenshots are old
- Tagline: "Find stale product screenshots on your marketing site."

**PlanTruth**
- Checks if plan names, prices, limits, and features are consistent across pricing page, help docs, and Stripe billing
- Can connect to Stripe as the billing source of truth
- Example: help docs say 10 seats, Stripe enforces 15, pricing page says 15
- Buyer: product ops, heads of product, CFOs
- Tagline: "Check if your pricing page, help docs, and billing system agree on what each plan includes."

**SupportTruth**
- Scans a help center for articles that don't match current product/pricing reality
- Discovers articles, extracts claims, compares against pricing page
- Example: 47 of 340 articles reference the old plan name
- Buyer: support ops managers, docs managers, PMs shipping breaking changes
- Tagline: "Find help articles that don't match your current product, pricing, or policies."

### 2 agent skills (not MCP servers — prompt templates for AI agents)

**ExpectationGap** — compares landing page promises vs real signup experience
**ProofGraph** — maps marketing claims to supporting evidence and scores proof strength

## The core insight

Every SaaS company has multiple surfaces describing the same things: pricing pages, help docs, marketing sites, changelogs, API docs, onboarding flows. These are maintained by different teams on different schedules. They diverge. Nobody detects it systematically.

QA tests code. Docs tools check grammar. Visual regression checks pixels. Nothing checks whether the pricing page and the help center agree on what the Pro plan includes.

## Technical details (for credibility, not for the articles' focus)

- TypeScript monorepo, open source on GitHub
- Uses Playwright for page crawling (handles JS-rendered pages)
- Uses Claude/GPT for claim extraction and comparison
- Deterministic pre-normalization before LLM comparison ($49/mo = $49/month, seats = users)
- SSRF protection, prompt injection protection, structured logging
- 159 tests, GitHub Actions CI
- Works via `npx mcp-server-launchlint` with just an API key

## What I need you to write

### Article 1: Product Hunt launch post

Write the copy for a Product Hunt launch. Follow PH conventions:
- Headline (short, punchy)
- Tagline (one line)
- Description (3-4 paragraphs, conversational, problem-first)
- Key features (bullet points)
- "Made with" section (TypeScript, MCP, Playwright, Claude API)

Focus on LaunchLint as the flagship. Mention the other 3 as part of the suite.

The tone should be: direct, no-BS, specific. Show a real example of the problem. Avoid "revolutionary", "game-changing", "AI-powered" fluff.

### Article 2: Reddit post for r/SaaS (or r/startups)

Write a Reddit post that reads like a founder sharing something they built to solve their own problem. Not promotional — genuine.

Structure:
- "We kept finding inconsistencies between our pricing page and help docs..."
- Show the specific problem with an example
- Explain what the tool does (briefly)
- Link to GitHub
- Ask for feedback

Tone: casual, honest, self-aware about limitations. Reddit hates self-promotion — this needs to feel like a person sharing, not a company launching.

### Article 3: LinkedIn post for PMMs and support leads

Write a LinkedIn post targeting product marketing managers and support ops leads. These are the primary buyers.

Structure:
- Hook: a specific pain point they recognize ("After every pricing change, someone forgets to update the help docs")
- The cost: support tickets, customer confusion, trust erosion
- What we built (2-3 sentences)
- A concrete example of the output
- CTA: link to GitHub

Tone: professional but not corporate. Specific, not generic.

### Article 4: Twitter/X thread (5-7 tweets)

Write a thread that shows the tool in action. The first tweet is the hook.

Structure:
- Tweet 1: the problem (specific, relatable)
- Tweet 2: why existing tools don't catch it
- Tweet 3: what truth-mcps does (30 words max)
- Tweet 4-5: concrete example with output
- Tweet 6: how to try it (npx command)
- Tweet 7: link to GitHub + mention @AnthropicAI

### Article 5: MCP directory listing description

Write a short description (100-200 words) suitable for MCP directory listings (mcp.so, smithery.ai, etc.). Write one per server (4 total).

Focus on: what it does, what input it needs, what output it produces. No fluff.

### Article 6: Technical blog post / dev.to article

Write a longer (800-1200 word) technical blog post explaining:
- The problem of cross-surface consistency in SaaS
- Why it's hard (different teams, different schedules, no tooling)
- The architecture: crawl → extract → normalize → compare → report
- How MCP makes this a natural fit (AI agents can call the tools)
- A worked example: auditing 3 URLs and interpreting the output
- How to set it up (5 lines of config)

Target audience: developers and technical PMMs. They should understand why this exists and want to try it.

## Research instructions

Before writing, research:
1. How other MCP servers are described and launched (look at popular ones on mcp.so)
2. How developer tools get traction on Product Hunt (look at recent successful launches)
3. What PMMs and support ops leads complain about on LinkedIn regarding content consistency
4. How similar tools position themselves (Lighthouse, Percy, Vale — but note these are NOT competitors, they solve different problems)

## Rules

- Be specific. Use numbers, examples, exact outputs.
- Do not use: "revolutionary", "game-changing", "cutting-edge", "AI-powered" (everyone says this)
- Do not describe features generically. Show what happens when you use the tool.
- The example output in the GitHub repo (packages/mcp-server-launchlint/examples/example-output.json) is a good reference for concrete examples.
- Each article should stand alone — a reader shouldn't need to read the others.
- Keep the Problem Hunt post under 500 words, Reddit under 400, LinkedIn under 300, tweets under 280 chars each.
