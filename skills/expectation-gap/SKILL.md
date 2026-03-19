# ExpectationGap

Compare what your landing page promises against what the signup flow actually delivers.

## Problem

Your landing page says "Get started in 60 seconds." Your signup flow takes 4 minutes and asks for a GitHub repo URL. Your marketing says "No code required." The onboarding asks you to paste a code snippet.

Nobody compares the marketing language against the real first-run experience. Growth teams measure activation rates but don't trace the cause back to broken promises on the landing page.

## How it works

This is an agent skill, not an MCP server. It orchestrates tools from LaunchLint and Playwright.

**Steps:**
1. Extract promises from the landing page (time estimates, effort claims, outcome promises)
2. Walk the signup flow via Playwright — record steps, time, and actions required
3. Compare promises against observations
4. Produce a gap report

## Example prompt

> "My landing page is https://acme.com and signup starts at https://acme.com/signup. Does the real experience match what the landing page promises?"

## Example output

| Promise | Source | Reality | Match? |
|---------|--------|---------|--------|
| "Get started in 60 seconds" | Homepage hero | Signup took 3m 47s (5 form fields, email verification) | No |
| "No credit card required" | Pricing CTA | No payment asked during signup | Yes |
| "See your first insight in 5 minutes" | Features section | Onboarding requires data import before any insight appears | No |

## Input

- Landing page URL
- Product signup URL

## Output

Markdown table of promises vs. reality with match/mismatch classification.
