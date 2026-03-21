# Launch Plan

## Phase 1: Pre-launch prep (before any publishing)

### 1.1 npm publish
- [ ] `npm publish` each of the 4 server packages
- [ ] Verify `npx mcp-server-launchlint` works on a fresh machine
- [ ] Verify `npx mcp-server-demodrift` works
- [ ] Verify `npx mcp-server-plantruth` works
- [ ] Verify `npx mcp-server-supporttruth` works

### 1.2 Live demo recording
- [ ] Record a 30-second screen capture: run LaunchLint against 3 real public URLs (e.g., stripe.com/pricing + docs.stripe.com + stripe.com/billing)
- [ ] Show the conflict output in terminal
- [ ] Convert to GIF for GitHub README, Product Hunt, and Twitter
- [ ] Tool: use `asciinema` for terminal recording or screen capture + gifski for conversion

### 1.3 Real-world example
- [ ] Run LaunchLint against a well-known SaaS with public pricing inconsistencies
- [ ] Capture the JSON output as a showcase example
- [ ] Use in articles (with the company name — it's public data)

### 1.4 Graphics
- [ ] Create a simple logo/icon for each tool (can be text-based, doesn't need to be fancy)
- [ ] Create an architecture diagram image from the ASCII pipeline in README
- [ ] Create a "before/after" comparison image: the inconsistency vs the report flagging it
- [ ] Tool: Excalidraw or Figma for diagrams, keep them simple

### 1.5 GitHub polish
- [ ] Add demo GIF to root README (after "Quick Start" section)
- [ ] Add GitHub topics/tags: `mcp`, `mcp-server`, `consistency`, `pricing`, `audit`, `saas`, `playwright`, `llm`
- [ ] Add GitHub repo description: "Find inconsistencies across your pricing page, docs, and changelog"
- [ ] Pin the repo on the GitHub profile

---

## Phase 2: MCP directory listings (day 1)

Submit to all MCP directories first — this is where MCP tool users actively search.

### 2.1 Listings
- [ ] Submit to mcp.so (4 listings, one per server)
- [ ] Submit to smithery.ai
- [ ] Submit to mcpmarket.com
- [ ] Submit to glama.ai/mcp/servers (if they accept submissions)
- [ ] Check if Anthropic's awesome-mcp-servers GitHub accepts PRs — submit if so

### 2.2 Content needed per listing
- Server name
- One-line description
- npm install command
- MCP config JSON snippet
- 3-5 bullet points of what it does
- Link to GitHub

Use the descriptions from ChatGPT's Article 5 (MCP directory listings).

---

## Phase 3: Product Hunt launch (day 2-3)

### 3.1 Setup
- [ ] Create Product Hunt maker account if not already
- [ ] Schedule launch for a Tuesday or Wednesday (highest traffic)
- [ ] Upload logo, screenshots, demo GIF
- [ ] Write the launch post using ChatGPT's Article 1

### 3.2 Launch day
- [ ] Publish at 12:01 AM PT (Product Hunt resets daily)
- [ ] Share the PH link on Twitter, LinkedIn, and relevant Slack/Discord communities
- [ ] Respond to every comment on PH within 2 hours
- [ ] Cross-post the PH link to r/SaaS with a brief intro

---

## Phase 4: Social media (day 2-7)

### 4.1 Twitter/X
- [ ] Post the thread from ChatGPT's Article 4
- [ ] Tag @AnthropicAI (built on MCP)
- [ ] Reply to relevant threads about pricing consistency, docs maintenance, SaaS ops
- [ ] Share the demo GIF as a standalone tweet

### 4.2 LinkedIn
- [ ] Post ChatGPT's Article 3
- [ ] Connect with and tag PMMs, support ops leads, DevRel people who talk about docs
- [ ] Share in relevant LinkedIn groups (SaaS Operations, Product Marketing)

### 4.3 Reddit
- [ ] Post ChatGPT's Article 2 to r/SaaS
- [ ] Cross-post or adapt for r/startups, r/SideProject
- [ ] Be present in comments, answer questions honestly
- [ ] Do NOT post to r/programming (too promotional, will get removed)

---

## Phase 5: Dev community (day 3-7)

### 5.1 dev.to / Hashnode
- [ ] Publish ChatGPT's Article 6 (technical blog post)
- [ ] Tag: mcp, typescript, playwright, saas, devtools

### 5.2 Hacker News
- [ ] Submit as "Show HN: truth-mcps — Find inconsistencies across your SaaS surfaces"
- [ ] Only if the Product Hunt launch gets traction (HN is high-risk, high-reward)
- [ ] Be prepared to answer technical questions in comments

### 5.3 Discord / Slack communities
- [ ] Share in MCP-related Discord servers
- [ ] Share in SaaS communities (MicroConf, Indie Hackers Slack)
- [ ] Share in Claude/Anthropic developer communities

---

## Phase 6: Ongoing (week 2+)

### 6.1 Iterate based on feedback
- [ ] Monitor GitHub issues for feature requests
- [ ] Fix any bugs found by early users immediately
- [ ] Add the most-requested features first

### 6.2 Content marketing
- [ ] Write a follow-up post: "What we found auditing 10 SaaS pricing pages"
- [ ] Run the tools against well-known products, share interesting findings
- [ ] Create comparison content: "LaunchLint vs manual launch checklists"

---

## Content-to-channel mapping

| Content | Channel | When |
|---------|---------|------|
| MCP directory descriptions | mcp.so, smithery.ai, mcpmarket.com | Day 1 |
| Product Hunt launch post | Product Hunt | Day 2 |
| Twitter thread | Twitter/X | Day 2 |
| LinkedIn post | LinkedIn | Day 2 |
| Reddit post | r/SaaS, r/startups | Day 2-3 |
| Technical blog post | dev.to / Hashnode | Day 3-5 |
| Show HN | Hacker News | Day 5-7 (if PH went well) |
| Demo GIF | GitHub README, all channels | Day 1 (prep) |

---

## Graphics needed

| Asset | Purpose | Format | Tool |
|-------|---------|--------|------|
| Demo GIF (30s) | README, PH, Twitter | GIF/MP4 | asciinema + gifski or screen capture |
| Architecture diagram | README, blog post | PNG/SVG | Excalidraw |
| Before/after comparison | PH, LinkedIn, blog | PNG | Figma or Excalidraw |
| Tool icons (4) | MCP listings, PH | SVG/PNG | Simple text-based or Figma |
| Social card (OG image) | Twitter, LinkedIn link previews | 1200x630 PNG | Figma |
