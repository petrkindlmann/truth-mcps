# ExpectationGap — Concept

## What it does

ExpectationGap extracts user-expectation-setting claims from a landing page (time estimates, effort claims, outcome promises), then walks the actual signup and first-run experience via Playwright, and compares what was promised against what was delivered. It outputs a gap report showing each promise alongside the observed reality.

## Why it exists

Activation rate optimization is one of the hottest areas in product-led growth. Companies invest heavily in funnel analytics, onboarding redesign, and A/B testing. But they rarely trace activation failures back to the root cause: the landing page set expectations that the product doesn't meet.

Common examples:
- "Get started in 60 seconds" → signup takes 4 minutes with email verification and 5 form fields
- "No code required" → onboarding asks you to install a JavaScript snippet
- "See your first insight in 5 minutes" → data import required before any insight appears
- "Free forever" → paywalled after 3 actions

These aren't bugs. They're promise-reality gaps that erode trust at the exact moment when trust matters most — the first experience.

Growth teams measure conversion rates at each funnel step but can't systematically answer: "Does our signup flow deliver what our landing page promises?"

## Why it's a skill, not an MCP

This is an investigation workflow, not a stable tool API:
1. Extract promises (uses LaunchLint's claim extractor)
2. Walk the signup flow (multi-step Playwright automation)
3. Record observations (time, steps, actions required)
4. Compare (custom logic matching promise types to observation types)
5. Report

The agent orchestrates these steps sequentially. There's no meaningful "call this tool with parameters and get a result" — it's a multi-step process that requires judgment at each stage (which link to click for signup, what counts as "getting started").

## How it works

### Step 1: Extract promises from landing page

Using LaunchLint's `extract_claims` tool on the landing page URL. Filter for claims that set user expectations:

- **Time claims:** "Get started in 60 seconds," "Set up in under 5 minutes"
- **Effort claims:** "No code required," "No credit card needed," "One-click setup"
- **Outcome claims:** "See your first insight in 5 minutes," "Start saving time today"
- **Simplicity claims:** "Easy to use," "Works out of the box," "No training needed"

### Step 2: Walk the signup flow

Using Playwright, navigate to the signup/start URL and walk through:
1. Record the signup form (number of fields, required fields, what information is requested)
2. Complete signup with test data
3. Record email verification requirement (if any)
4. Walk onboarding flow (record each step, required actions, time elapsed)
5. Identify when the user reaches "first value" — the promised outcome

Record at each step: time elapsed, actions required, complexity level, any paywall or blocker.

### Step 3: Compare

For each promise, check against observations:

| Promise type | What to check |
|-------------|--------------|
| Time claim ("60 seconds") | Actual elapsed time from clicking "Sign Up" to reaching first value |
| Effort claim ("no code") | Whether any step requires technical knowledge or code |
| Outcome claim ("first insight in 5 min") | Whether the promised outcome is reachable within the stated timeframe |
| Simplicity claim ("one-click") | Number of clicks and form fields required |

### Step 4: Report

A table showing each promise alongside the observed reality:

| Promise | Source | Reality | Match? |
|---------|--------|---------|--------|
| "Get started in 60 seconds" | Hero section | 3m 47s (5 fields, email verification) | No |
| "No credit card required" | CTA button | No payment requested | Yes |

## Technical challenges

1. **Signup flow automation.** Walking a signup flow with Playwright requires knowing which buttons to click, what form fields to fill, and how to handle email verification. This is product-specific and fragile.

2. **Defining "first value."** When does a user "get started"? When they see the dashboard? When they complete onboarding? When they create their first item? This varies per product.

3. **Promise interpretation.** "Get started in 60 seconds" — does "get started" mean "create an account" or "do something useful"? The comparison requires interpreting the promise's implied meaning.

4. **Auth walls.** Signup creates an account. The tool needs to handle email verification, which may require email access or a skip mechanism.

## Acceptance criteria

1. Extracts at least 3 expectation-setting claims from a landing page
2. Walks a signup flow and records time, steps, and actions
3. Matches promises against observations
4. Classifies each as match or mismatch
5. Produces a readable comparison table
6. Works on at least 3 different SaaS signup flows in testing

## What it does NOT do

- Does not fix the landing page or the signup flow
- Does not run A/B tests
- Does not measure conversion rates
- Does not handle complex signup flows with third-party OAuth exclusively
- Does not replace user testing or UX research
