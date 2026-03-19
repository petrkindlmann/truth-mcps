# ProofGraph

Map every marketing claim to its supporting evidence. Score how strong, fresh, and relevant the proof is.

## Problem

Your pricing page claims "saves 40% of support time." The only proof is a 2-year-old case study from a customer who churned. Your homepage says "trusted by 500+ companies" but shows 12 logos, 3 of which cancelled.

Nobody systematically maps claims to evidence. PMMs maintain a "proof library" in a spreadsheet that's always outdated.

## How it works

Agent skill. Orchestrates LaunchLint's claim extractor + web crawling.

**Steps:**
1. Extract claims from a marketing page
2. For each claim, search the same site for supporting evidence (case studies, data citations, testimonials, certifications, customer logos, benchmarks)
3. Score each claim's proof on: freshness, proximity, specificity, independence
4. Produce a claim-to-proof map

## Example prompt

> "Audit the proof behind the claims on https://acme.com/why-acme"

## Example output

| Claim | Proof found | Freshness | Strength | Issue |
|-------|------------|-----------|----------|-------|
| "Saves 40% of support time" | Case study: Acme Corp (2024) | Stale (2 years old) | Weak (single customer, customer churned) | Proof is outdated and from a former customer |
| "SOC 2 Type II certified" | /security page links to Vanta report | Current | Strong (third-party, verifiable) | None |
| "Trusted by 500+ companies" | 12 logos shown | Current | Weak (12 logos doesn't prove 500+) | Claim exceeds visible evidence |
| "99.9% uptime" | No proof found on site | — | None | Unsupported claim |

## Input

- Marketing page URL

## Output

JSON/Markdown claim-to-proof map with scores.

## Proof scoring dimensions

- **Freshness:** When was the proof produced? (<6 months = fresh, 6-18 months = aging, >18 months = stale)
- **Proximity:** How closely does the proof relate to the exact claim? (direct evidence vs. tangentially related)
- **Specificity:** Is the proof about the exact claim or a general area? ("saves 40% of support time" proved by a case study measuring support time = specific)
- **Independence:** First-party data vs. third-party validation (third-party is stronger)
