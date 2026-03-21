import { z } from "zod";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import {
  crawlMultiple,
  crawlSurface,
  extractClaims,
  normalizeTopicsGlobally,
  resolveEntities,
  findConflicts,
  scoreSeverity,
  toJSON,
  llm,
  cleanJsonResponse,
  getSkippedClusterCount,
  type AuditReport,
  type Claim,
  type ClaimChange,
  type Surface,
} from "@truth-mcps/core";

export function registerTools(server: McpServer): void {
  // Tool 1: lint_launch
  server.tool(
    "lint_launch",
    "Audit consistency across multiple customer-facing URLs. Crawls 2-10 pages, extracts verifiable claims, and finds where they disagree. Processing time: ~30s per URL plus ~10s for comparison.",
    {
      urls: z
        .array(z.string().url())
        .min(2)
        .max(10)
        .describe("2-10 public URLs to audit for consistency"),
      focus: z
        .enum(["all", "pricing", "features", "dates"])
        .default("all")
        .describe("Focus area for the audit"),
    },
    async ({ urls, focus }) => {
      try {
        const report = await runAudit(urls, focus);
        return {
          content: [{ type: "text" as const, text: toJSON(report) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Tool 2: compare_surfaces
  server.tool(
    "compare_surfaces",
    "Compare two specific URLs for claim-level consistency. Processing time: ~1-2 minutes.",
    {
      url_a: z.string().url().describe("First URL to compare"),
      url_b: z.string().url().describe("Second URL to compare"),
    },
    async ({ url_a, url_b }) => {
      try {
        const report = await runAudit([url_a, url_b], "all");
        return {
          content: [{ type: "text" as const, text: toJSON(report) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Tool 3: extract_claims
  server.tool(
    "extract_claims",
    "Extract all verifiable claims from a single URL. Processing time: ~30-45 seconds.",
    {
      url: z.string().url().describe("URL to extract claims from"),
    },
    async ({ url }) => {
      try {
        const surface = await crawlSurface(url);
        const claims = await extractClaims(surface);

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(claims, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Tool 4: compare_claims
  server.tool(
    "compare_claims",
    "Compare old vs new version of a page and explain what claims changed. Use two different URLs representing before/after states. Processing time: ~1-2 minutes.",
    {
      before_url: z
        .string()
        .url()
        .describe("URL representing the 'before' state"),
      after_url: z
        .string()
        .url()
        .describe("URL representing the 'after' state"),
    },
    async ({ before_url, after_url }) => {
      try {
        const [beforeSurface, afterSurface] = await Promise.all([
          crawlSurface(before_url),
          crawlSurface(after_url),
        ]);

        let [beforeClaims, afterClaims] = await Promise.all([
          extractClaims(beforeSurface),
          extractClaims(afterSurface),
        ]);

        // Global topic normalization + entity resolution for consistent matching
        let allClaims = await normalizeTopicsGlobally([
          ...beforeClaims,
          ...afterClaims,
        ]);
        allClaims = await resolveEntities(allClaims);
        beforeClaims = allClaims.filter(
          (c) => c.surfaceUrl === beforeSurface.url,
        );
        afterClaims = allClaims.filter(
          (c) => c.surfaceUrl === afterSurface.url,
        );

        const changes = await diffClaims(beforeClaims, afterClaims);

        return {
          content: [
            {
              type: "text" as const,
              text: JSON.stringify(changes, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text" as const,
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    },
  );
}

async function runAudit(
  urls: string[],
  focus: string,
): Promise<AuditReport> {
  // 1. Crawl all surfaces
  const surfaces = await crawlMultiple(urls);

  if (surfaces.length < 2) {
    throw new Error(
      `Need at least 2 successfully crawled surfaces, got ${surfaces.length}`,
    );
  }

  // Build surface type lookup for severity scorer
  const surfaceTypes = new Map<string, Surface["type"]>();
  for (const s of surfaces) {
    surfaceTypes.set(s.url, s.type);
  }

  // 2. Extract claims from each surface
  let allClaims: Claim[] = [];
  for (const surface of surfaces) {
    const claims = await extractClaims(surface);
    allClaims.push(...claims);
  }

  // 3. Filter by focus area
  if (focus !== "all") {
    const focusTypeMap: Record<string, string[]> = {
      pricing: ["price", "limit"],
      features: ["feature", "commitment"],
      dates: ["date"],
    };
    const allowedTypes = focusTypeMap[focus] ?? [];
    if (allowedTypes.length > 0) {
      allClaims = allClaims.filter((c) => allowedTypes.includes(c.type));
    }
  }

  // 4. Global topic normalization (sees all claims across all surfaces)
  allClaims = await normalizeTopicsGlobally(allClaims);

  // 5. Resolve entities (safety net for any remaining similar topics)
  allClaims = await resolveEntities(allClaims);

  // 5. Find conflicts
  let conflicts = await findConflicts(allClaims);

  // 6. Re-score severity with surface type context
  conflicts = conflicts.map((c) => ({
    ...c,
    severity: scoreSeverity(c, surfaceTypes),
  }));

  // 7. Build warnings
  const warnings: string[] = [];
  const skipped = getSkippedClusterCount();
  if (skipped > 0) {
    warnings.push(
      `${skipped} topic cluster${skipped > 1 ? "s" : ""} skipped due to LLM errors — some conflicts may not have been detected`,
    );
  }
  if (surfaces.length < urls.length) {
    warnings.push(
      `${urls.length - surfaces.length} URL${urls.length - surfaces.length > 1 ? "s" : ""} failed to crawl`,
    );
  }
  // Warn about truncated pages
  for (const s of surfaces) {
    if (s.rawText.length >= 12_000) {
      warnings.push(
        `Page "${s.title}" (${s.url}) was truncated at 20K characters — claims from content beyond this point may be missed`,
      );
    }
  }

  // 8. Build report
  const report: AuditReport = {
    id: `audit_${Date.now()}`,
    createdAt: new Date().toISOString(),
    surfaces: surfaces.map((s) => ({
      ...s,
      rawText: "",
      rawHtml: "",
    })),
    claims: allClaims,
    conflicts,
    warnings,
    summary: {
      surfacesScanned: surfaces.length,
      claimsExtracted: allClaims.length,
      conflictsFound: conflicts.length,
      contradictions: conflicts.filter((c) => c.kind === "contradiction").length,
      coverageGaps: conflicts.filter((c) => c.kind === "coverage-gap").length,
      critical: conflicts.filter((c) => c.severity === "critical").length,
      warning: conflicts.filter((c) => c.severity === "warning").length,
      info: conflicts.filter((c) => c.severity === "info").length,
    },
  };

  return report;
}

async function diffClaims(
  before: Claim[],
  after: Claim[],
): Promise<ClaimChange[]> {
  const changes: ClaimChange[] = [];

  // Group by topic to handle multiple claims per topic
  const beforeByTopic = new Map<string, Claim[]>();
  for (const c of before) {
    const existing = beforeByTopic.get(c.topic) ?? [];
    existing.push(c);
    beforeByTopic.set(c.topic, existing);
  }

  const afterByTopic = new Map<string, Claim[]>();
  for (const c of after) {
    const existing = afterByTopic.get(c.topic) ?? [];
    existing.push(c);
    afterByTopic.set(c.topic, existing);
  }

  const allTopics = new Set([
    ...beforeByTopic.keys(),
    ...afterByTopic.keys(),
  ]);

  // Collect changed pairs for LLM classification
  const changedPairs: {
    topic: string;
    before: Claim;
    after: Claim;
  }[] = [];

  for (const topic of allTopics) {
    const beforeClaims = beforeByTopic.get(topic);
    const afterClaims = afterByTopic.get(topic);

    if (!beforeClaims) {
      for (const claim of afterClaims!) {
        changes.push({
          topic,
          type: "added",
          after: claim,
          explanation: `New claim "${claim.text}" was added.`,
        });
      }
    } else if (!afterClaims) {
      for (const claim of beforeClaims) {
        changes.push({
          topic,
          type: "removed",
          before: claim,
          explanation: `Claim "${claim.text}" was removed.`,
        });
      }
    } else {
      // Compare claims in each group, tracking which after-claims were matched
      const matchedAfterIndices = new Set<number>();

      for (const b of beforeClaims) {
        const matchIdx = afterClaims.findIndex((a) => a.text === b.text);
        if (matchIdx >= 0) {
          matchedAfterIndices.add(matchIdx);
          // Exact text match — unchanged, skip
        } else {
          // Text changed — find best unmatched after-claim for comparison
          const unmatchedAfter = afterClaims.find(
            (_, i) => !matchedAfterIndices.has(i),
          );
          if (unmatchedAfter) {
            const unmatchedIdx = afterClaims.indexOf(unmatchedAfter);
            matchedAfterIndices.add(unmatchedIdx);
            changedPairs.push({ topic, before: b, after: unmatchedAfter });
          } else {
            // More before-claims than after-claims — this one was removed
            changes.push({
              topic,
              type: "removed",
              before: b,
              explanation: `Claim "${b.text}" was removed.`,
            });
          }
        }
      }

      // Any unmatched after-claims are newly added
      for (let i = 0; i < afterClaims.length; i++) {
        if (!matchedAfterIndices.has(i)) {
          changes.push({
            topic,
            type: "added",
            after: afterClaims[i]!,
            explanation: `New claim "${afterClaims[i]!.text}" was added.`,
          });
        }
      }
    }
  }

  // Classify changes using LLM in one batch call
  if (changedPairs.length > 0) {
    const classifications = await classifyChanges(changedPairs);
    for (let i = 0; i < changedPairs.length; i++) {
      const pair = changedPairs[i]!;
      const classification = classifications[i] ?? "changed";
      changes.push({
        topic: pair.topic,
        type: classification,
        before: pair.before,
        after: pair.after,
        explanation: `Changed from "${pair.before.text}" to "${pair.after.text}".`,
      });
    }
  }

  return changes;
}

const ClassifySchema = z.object({
  classifications: z.array(
    z.object({
      index: z.number(),
      type: z.enum([
        "strengthened",
        "weakened",
        "made-vaguer",
        "made-more-specific",
        "changed",
      ]),
    }),
  ),
});

async function classifyChanges(
  pairs: { topic: string; before: Claim; after: Claim }[],
): Promise<ClaimChange["type"][]> {
  const pairList = pairs
    .map(
      (p, i) =>
        `${i + 1}. Topic: "${p.topic}"\n   Before: "${p.before.text}"\n   After: "${p.after.text}"`,
    )
    .join("\n\n");

  const prompt = `For each pair of claims below, classify how the claim changed from "before" to "after":

${pairList}

Classification types:
- "strengthened": A limit/value increased, a guarantee was added, commitment became firmer
- "weakened": A limit/value decreased, a guarantee was removed, commitment became softer
- "made-vaguer": Specific details were removed (e.g., "10 seats" → "multiple seats")
- "made-more-specific": Vague claim became specific (e.g., "multiple seats" → "10 seats")
- "changed": General change that doesn't fit the above categories

Respond with valid JSON only:
{"classifications": [{"index": 1, "type": "strengthened"}, ...]}`;

  try {
    const response = await llm(prompt, {
      json: true,
      system:
        "You are a precise claim change classifier. Output valid JSON only.",
    });

    const parsed = ClassifySchema.parse(
      JSON.parse(cleanJsonResponse(response)),
    );

    // Map back to ordered results
    const result: ClaimChange["type"][] = new Array(pairs.length).fill(
      "changed",
    );
    for (const c of parsed.classifications) {
      const idx = c.index - 1;
      if (idx >= 0 && idx < pairs.length) {
        result[idx] = c.type;
      }
    }
    return result;
  } catch {
    // Fallback: return "changed" for all
    return pairs.map(() => "changed");
  }
}
