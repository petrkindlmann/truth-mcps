import { llm } from "./llm.js";
import { cleanJsonResponse } from "./utils.js";
import type { Claim } from "./types.js";

/**
 * Groups claims by normalized topic, merging topics that are
 * semantically equivalent (e.g., "pro-plan-seats" and "professional-plan-seats").
 *
 * Uses string similarity heuristics with LLM fallback for ambiguous cases.
 * Transitive closure via union-find ensures A↔B and B↔C implies A↔C.
 */
export async function resolveEntities(claims: Claim[]): Promise<Claim[]> {
  const topics = [...new Set(claims.map((c) => c.topic))];
  if (topics.length <= 1) return claims;

  // Union-find for transitive closure
  const parent = new Map<string, string>();
  for (const t of topics) parent.set(t, t);

  function find(x: string): string {
    let root = x;
    while (parent.get(root) !== root) {
      root = parent.get(root)!;
    }
    // Path compression
    let curr = x;
    while (curr !== root) {
      const next = parent.get(curr)!;
      parent.set(curr, root);
      curr = next;
    }
    return root;
  }

  function union(a: string, b: string): void {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) {
      // Prefer the shorter topic as canonical (more concise = better label)
      // Break ties lexicographically for determinism
      if (ra.length < rb.length || (ra.length === rb.length && ra <= rb)) {
        parent.set(rb, ra);
      } else {
        parent.set(ra, rb);
      }
    }
  }

  // Phase 1: String similarity merges
  for (let i = 0; i < topics.length; i++) {
    for (let j = i + 1; j < topics.length; j++) {
      if (find(topics[i]!) === find(topics[j]!)) continue;
      if (areSimilarTopics(topics[i]!, topics[j]!)) {
        union(topics[i]!, topics[j]!);
      }
    }
  }

  // Phase 2: LLM fallback for topics that didn't merge but might be related
  // Only check unmerged topics that share at least one token
  const ambiguousPairs: [string, string][] = [];
  for (let i = 0; i < topics.length; i++) {
    for (let j = i + 1; j < topics.length; j++) {
      if (find(topics[i]!) === find(topics[j]!)) continue;
      if (shareAnyToken(topics[i]!, topics[j]!)) {
        ambiguousPairs.push([topics[i]!, topics[j]!]);
      }
    }
  }

  // Process ambiguous pairs in batches of 20
  if (ambiguousPairs.length > 0) {
    const BATCH_SIZE = 20;
    for (let i = 0; i < ambiguousPairs.length; i += BATCH_SIZE) {
      const batch = ambiguousPairs.slice(i, i + BATCH_SIZE);
      const merges = await llmResolvePairs(batch);
      for (const [a, b] of merges) {
        union(a, b);
      }
    }
  }

  // Apply merges
  return claims.map((claim) => {
    const canonical = find(claim.topic);
    if (canonical !== claim.topic) {
      return { ...claim, topic: canonical };
    }
    return claim;
  });
}

function normalize(topic: string): string {
  return topic
    .toLowerCase()
    .replace(/[-_\s]+/g, " ")
    .replace(/\bplan\b/g, "")
    .replace(/\btier\b/g, "")
    .replace(/\bpackage\b/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(topic: string): Set<string> {
  return new Set(normalize(topic).split(" ").filter((t) => t.length > 0));
}

function shareAnyToken(a: string, b: string): boolean {
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);
  for (const t of tokensA) {
    if (tokensB.has(t)) return true;
  }
  return false;
}

function areSimilarTopics(a: string, b: string): boolean {
  const na = normalize(a);
  const nb = normalize(b);

  // Skip if normalization produces empty or very short strings
  if (na.length < 2 || nb.length < 2) return false;

  // Exact match after normalization
  if (na === nb) return true;

  // One contains the other (but only if the contained string is substantial)
  if (na.length >= 4 && nb.length >= 4) {
    if (na.includes(nb) || nb.includes(na)) return true;
  }

  // Token overlap: require >70% and at least 2 shared tokens
  const tokensA = tokenize(a);
  const tokensB = tokenize(b);

  if (tokensA.size === 0 || tokensB.size === 0) return false;

  let overlap = 0;
  for (const t of tokensA) {
    if (tokensB.has(t)) overlap++;
  }

  if (overlap < 2) return false;

  const similarity = overlap / Math.max(tokensA.size, tokensB.size);
  return similarity >= 0.7;
}

async function llmResolvePairs(
  pairs: [string, string][],
): Promise<[string, string][]> {
  const pairList = pairs
    .map(([a, b], i) => `${i + 1}. "${a}" vs "${b}"`)
    .join("\n");

  const prompt = `You are resolving entity names. For each pair of topic identifiers below, determine if they refer to the same concept (just named differently) or if they are genuinely different topics.

${pairList}

Rules:
- "Pro" = "Professional" = "Pro Plan" (same entity, different name)
- "seats" = "team members" = "collaborators" (same concept)
- "10K" = "10,000" = "10000" (same number)
- "unlimited" vs "50GB" are NOT the same (this is a conflict, not a naming difference)
- "monthly" vs "annual" are NOT the same (different billing periods)
- "api-rate-limit" vs "api-quota" ARE the same (same concept)
- "storage-limit" vs "seat-limit" are NOT the same (different resources)

Respond with valid JSON only:
{"matches": [{"pair": 1, "same": true}, {"pair": 2, "same": false}, ...]}`;

  try {
    const response = await llm(prompt, {
      json: true,
      system:
        "You are a precise entity resolution engine. Output valid JSON only.",
    });

    const parsed = JSON.parse(cleanJsonResponse(response));
    const result: [string, string][] = [];

    if (Array.isArray(parsed.matches)) {
      for (const match of parsed.matches) {
        if (match.same && typeof match.pair === "number") {
          const idx = match.pair - 1;
          if (idx >= 0 && idx < pairs.length) {
            result.push(pairs[idx]!);
          }
        }
      }
    }

    return result;
  } catch {
    // LLM fallback failed — continue with string-only resolution
    return [];
  }
}
