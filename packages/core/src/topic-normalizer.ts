import { z } from "zod";
import { llm } from "./llm.js";
import { cleanJsonResponse } from "./utils.js";
import { normalizeTopic } from "./normalizer.js";
import { logger } from "./logger.js";
import type { Claim } from "./types.js";

const TopicAssignmentSchema = z.object({
  assignments: z.array(
    z.object({
      claimIndex: z.number(),
      canonicalTopic: z.string(),
    }),
  ),
});

/**
 * Global topic normalization pass.
 *
 * Takes ALL claims from ALL surfaces after extraction and assigns
 * canonical topic IDs using one LLM call that sees the full claim
 * inventory. This produces far more consistent topics than per-page
 * extraction because the LLM can group claims across surfaces.
 *
 * Falls back to the original per-page topics on LLM failure.
 */
export async function normalizeTopicsGlobally(
  claims: Claim[],
): Promise<Claim[]> {
  if (claims.length === 0) return claims;
  if (claims.length === 1) return claims;

  // Build a compact claim summary for the LLM
  // Group by existing topic first to reduce redundancy
  const uniqueTopics = [...new Set(claims.map((c) => c.topic))];

  // If there are very few unique topics already, normalization is unlikely to help
  if (uniqueTopics.length <= 2) return claims;

  // Build claim list with index, source URL, text, and current topic
  const claimSummaries = claims
    .map(
      (c, i) =>
        `[${i}] source="${c.surfaceUrl}" type=${c.type} subject="${c.subject ?? ""}" text="${c.text}" currentTopic="${c.topic}"`,
    )
    .join("\n");

  // Cap prompt size — for very large claim sets, only send first 100
  const maxClaims = Math.min(claims.length, 100);
  const truncatedSummaries = claims
    .slice(0, maxClaims)
    .map(
      (c, i) =>
        `[${i}] source="${c.surfaceUrl}" type=${c.type} subject="${c.subject ?? ""}" text="${c.text}" currentTopic="${c.topic}"`,
    )
    .join("\n");

  const prompt = `You are normalizing topic identifiers for a set of claims extracted from multiple web pages.

Your job: assign a canonical kebab-case topic to each claim so that claims about the SAME concept from DIFFERENT pages share the SAME topic ID.

<claims>
${truncatedSummaries}
</claims>

Rules:
- Claims about the same concept MUST get the same topic even if the original pages used different wording
- "Pro plan seat limit" and "Professional tier: max collaborators" should both get topic "pro-seats"
- "$49/month" and "$49/mo" are the same topic (e.g., "pro-monthly-price")
- Monthly price and annual price are DIFFERENT topics (e.g., "pro-monthly-price" vs "pro-annual-price")
- "unlimited" and "50GB" for storage are different VALUES of the same topic (e.g., both get "pro-storage")
- Use short, clear topic IDs: "{plan}-{attribute}" format preferred
- Preserve the original topic if it's already good

Return ONLY claims where the canonicalTopic differs from the currentTopic.

Respond with valid JSON:
{"assignments": [{"claimIndex": 0, "canonicalTopic": "pro-seats"}, ...]}

If all topics are already well-normalized, return: {"assignments": []}`;

  try {
    const response = await llm(prompt, {
      json: true,
      system:
        "You are a precise topic normalization engine. Assign consistent canonical topic IDs across claims from different web pages. Output valid JSON only.",
    });

    const parsed = TopicAssignmentSchema.parse(
      JSON.parse(cleanJsonResponse(response)),
    );

    if (parsed.assignments.length === 0) {
      logger.debug("Global topic normalization: all topics already consistent");
      return claims;
    }

    // Apply reassignments
    const reassigned = [...claims];
    let changedCount = 0;

    for (const assignment of parsed.assignments) {
      const idx = assignment.claimIndex;
      if (idx >= 0 && idx < maxClaims) {
        const newTopic = normalizeTopic(assignment.canonicalTopic);
        if (newTopic !== reassigned[idx]!.topic) {
          reassigned[idx] = { ...reassigned[idx]!, topic: newTopic };
          changedCount++;
        }
      }
    }

    logger.info("Global topic normalization complete", {
      totalClaims: claims.length,
      topicsReassigned: changedCount,
    });

    return reassigned;
  } catch (err) {
    // Fall back to original per-page topics — no harm done
    logger.warn("Global topic normalization failed, using per-page topics", {
      error: err instanceof Error ? err.message : String(err),
    });
    return claims;
  }
}
