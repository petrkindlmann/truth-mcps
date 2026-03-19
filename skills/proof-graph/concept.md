# ProofGraph — Concept

## What it does

ProofGraph extracts every marketing claim from a page, searches the same website for supporting evidence (case studies, data citations, testimonials, certifications, customer logos, benchmarks), and scores each claim on how well it's supported. It outputs a claim-to-proof map that shows which claims are well-evidenced, which have weak or stale proof, and which have no proof at all.

## Why it exists

Marketing teams make claims. Some are well-supported ("SOC 2 Type II certified" with a link to the Vanta report). Some are aspirational ("the most powerful analytics platform"). Some were once supported but the proof has decayed (a case study from a customer who churned 2 years ago). Some are specific and measurable but have zero evidence on the site ("saves 40% of support time").

The consequences of unsupported claims:

1. **Legal risk.** The FTC requires "claim substantiation" — advertisers must have evidence before making claims. This applies to SaaS too, especially for measurable claims.
2. **Buyer skepticism.** Enterprise buyers increasingly demand proof. A claim without evidence is a red flag in procurement review.
3. **Sales friction.** The sales objection "where's the proof for that?" is common. If the website doesn't answer it, the sales cycle extends.
4. **Trust erosion.** Prospects who evaluate multiple vendors compare who backs up claims with evidence. Unsupported claims look like bluster.

Nobody maintains a systematic map of claims to evidence. PMMs often have a "proof library" or "evidence vault" in a Google Sheet, but it goes stale. Nobody regularly checks whether the proof is still fresh, relevant, and from active customers.

## Why it's a skill, not an MCP

Proof mapping is an analytical investigation, not a tool with a stable API:
1. Extract claims from the target page
2. For each claim, search the site for relevant evidence (case studies, data pages, security page, customer page)
3. Evaluate the evidence quality on multiple dimensions
4. Build the map

The agent needs to make judgment calls at each step: is this case study relevant to this claim? Is a 2-year-old testimonial still valid? This requires conversational reasoning, not a deterministic tool.

## How it works

### Step 1: Extract claims

Using LaunchLint's `extract_claims` tool on the marketing page. All claim types are relevant, but ProofGraph particularly targets:

- **Quantitative claims:** "Saves 40% of support time," "10x faster than competitors"
- **Superlative claims:** "The most comprehensive platform," "Industry-leading security"
- **Trust claims:** "SOC 2 certified," "GDPR compliant," "99.9% uptime"
- **Social proof claims:** "Trusted by 500+ companies," "Used by teams at [logos]"
- **Outcome claims:** "Increase revenue by 30%," "Reduce churn by 50%"

### Step 2: Search for proof

For each claim, the agent searches the same website for supporting evidence:

- **Case studies:** `/case-studies/`, `/customers/`, `/success-stories/`
- **Data pages:** `/benchmarks/`, `/stats/`, `/report/`
- **Security/compliance:** `/security/`, `/trust/`, `/compliance/`
- **Customer logos:** `/customers/`, homepage logo bar
- **Testimonials:** On-page quotes, review aggregator badges
- **Third-party validation:** Analyst mentions, award badges, certification logos

### Step 3: Score proof quality

Each claim-proof pair is scored on four dimensions:

**Freshness** — When was the proof produced?
- Fresh: < 6 months old
- Aging: 6-18 months old
- Stale: > 18 months old
- Unknown: no date visible

**Proximity** — How closely does the proof relate to the exact claim?
- Direct: proof measures exactly what the claim states ("saves 40% of support time" proved by a case study measuring support time reduction)
- Related: proof covers the same area but not the exact metric ("saves time" proved by a general efficiency case study)
- Tangential: proof is loosely related at best

**Specificity** — How specific is the proof?
- Specific: names a customer, gives exact numbers, describes methodology
- General: references "customers" or "users" without specifics
- Vague: generic statements like "trusted by leading companies"

**Independence** — Who produced the proof?
- Third-party: analyst report, certification body, independent benchmark
- Customer-generated: testimonial, review, case study quote
- First-party: company's own data, internal benchmark

### Step 4: Build the map

Output is a structured claim-to-proof map:

```
Claim: "Saves 40% of support time"
Proof: Case study - Acme Corp (2024)
Freshness: Stale (2 years old)
Proximity: Direct (measures support time reduction)
Specificity: Specific (names customer, gives number)
Independence: Customer-generated
Issues: Proof is from a customer who churned. Date is over 18 months old.
```

## Technical challenges

1. **Evidence discovery.** Finding where on a website the proof lives requires crawling multiple pages. Case studies might be at `/customers/acme-corp` or `/resources/case-studies/how-acme-saved-time`. No standard URL structure.

2. **Proof-claim matching.** Determining whether a case study about "improving team efficiency" is evidence for the claim "saves 40% of support time" requires semantic understanding.

3. **Freshness detection.** Proof pages often don't have visible dates. The tool may need to check metadata, URL patterns, or content clues ("published 2024") to estimate age.

4. **Logo verification.** "Trusted by 500+ companies" with 12 logos shown — is that adequate proof? And are those companies still customers? The tool can count visible logos but can't verify active customer status.

5. **Subjectivity.** What constitutes "adequate proof" for a superlative claim like "the most powerful platform"? Some claims are inherently unprovable. The tool should flag these as "puffery — no proof expected" rather than "unsupported."

## Acceptance criteria

1. Extracts at least 5 distinct claims from a marketing page
2. Searches the same website for evidence relevant to each claim
3. Scores each claim-proof pair on freshness, proximity, specificity, and independence
4. Identifies claims with no supporting evidence
5. Identifies proof that is stale (> 18 months)
6. Distinguishes puffery/superlatives from specific verifiable claims
7. Produces a structured claim-to-proof map

## What it does NOT do

- Does not verify whether claims are factually true (only whether evidence exists on the site)
- Does not access third-party review sites (G2, Capterra) for evidence
- Does not check competitor claims
- Does not generate proof or suggest how to create it
- Does not provide legal advice on claim substantiation requirements
- Does not contact customers to verify testimonial accuracy
