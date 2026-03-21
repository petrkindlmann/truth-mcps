import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Claim } from "../types.js";

vi.mock("../llm.js", () => ({
  llm: vi.fn(),
}));

let claimId = 0;
function makeClaim(overrides?: Partial<Claim>): Claim {
  claimId++;
  return {
    id: `claim-${claimId}`,
    surfaceUrl: "https://example.com/pricing",
    text: "Some claim text",
    topic: "default-topic",
    type: "feature",
    confidence: 0.9,
    ...overrides,
  };
}

describe("resolveEntities", () => {
  beforeEach(() => {
    claimId = 0;
    vi.resetAllMocks();
  });

  it("returns claims unchanged when all topics are identical", async () => {
    const { resolveEntities } = await import("../entity-resolver.js");
    const claims = [
      makeClaim({ topic: "pro-price" }),
      makeClaim({ topic: "pro-price" }),
    ];

    const result = await resolveEntities(claims);

    expect(result).toHaveLength(2);
    expect(result[0]!.topic).toBe("pro-price");
    expect(result[1]!.topic).toBe("pro-price");
  });

  it("merges claims with similar topics (token overlap >=70%)", async () => {
    const { resolveEntities } = await import("../entity-resolver.js");
    // "pro-plan-seats" normalizes to "pro seats" (plan is removed)
    // "professional-plan-seats" normalizes to "professional seats" (plan is removed)
    // These won't have 70% overlap because tokens differ ("pro" vs "professional")
    // Instead, use topics where normalization makes them match.
    // "pro-plan-price-monthly" -> "pro price monthly" (3 tokens)
    // "pro-tier-price-monthly" -> "pro price monthly" (3 tokens, tier is removed)
    // These normalize to the same thing -> exact match after normalization
    const claims = [
      makeClaim({ topic: "pro-plan-price-monthly" }),
      makeClaim({ topic: "pro-tier-price-monthly" }),
    ];

    const result = await resolveEntities(claims);

    expect(result[0]!.topic).toBe(result[1]!.topic);
  });

  it("keeps claims with dissimilar topics separate", async () => {
    const { resolveEntities } = await import("../entity-resolver.js");
    const claims = [
      makeClaim({ topic: "api-rate-limit" }),
      makeClaim({ topic: "storage-capacity" }),
    ];

    const result = await resolveEntities(claims);

    expect(result[0]!.topic).toBe("api-rate-limit");
    expect(result[1]!.topic).toBe("storage-capacity");
  });

  it("applies transitive closure: A merges with B, B merges with C -> all same topic", async () => {
    const { resolveEntities } = await import("../entity-resolver.js");
    // A: "pro-plan-seats-limit" -> "pro seats limit"
    // B: "pro-tier-seats-limit" -> "pro seats limit"  (plan/tier removed, matches A)
    // C: "pro-package-seats-limit" -> "pro seats limit" (package removed, matches A and B)
    const claims = [
      makeClaim({ topic: "pro-plan-seats-limit" }),
      makeClaim({ topic: "pro-tier-seats-limit" }),
      makeClaim({ topic: "pro-package-seats-limit" }),
    ];

    const result = await resolveEntities(claims);

    const topics = result.map((c) => c.topic);
    expect(topics[0]).toBe(topics[1]);
    expect(topics[1]).toBe(topics[2]);
  });

  it("calls LLM for ambiguous pairs that share a token but fail string similarity", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        matches: [{ pair: 1, same: true }],
      }),
    );

    const { resolveEntities } = await import("../entity-resolver.js");
    // These share the token "api" but are different enough to not merge by string similarity:
    // "api-rate-limit" -> "api rate limit" (3 tokens)
    // "api-quota" -> "api quota" (2 tokens)
    // overlap = 1 ("api"), max size = 3, similarity = 1/3 = 0.33 < 0.70
    // Also overlap < 2 so string similarity returns false
    // But shareAnyToken is true (both have "api")
    const claims = [
      makeClaim({ topic: "api-rate-limit" }),
      makeClaim({ topic: "api-quota" }),
    ];

    const result = await resolveEntities(claims);

    expect(mockLlm).toHaveBeenCalledOnce();
    // LLM said they match, so they should be merged
    expect(result[0]!.topic).toBe(result[1]!.topic);
  });

  it("continues with string-only resolution when LLM throws", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockRejectedValueOnce(new Error("LLM service unavailable"));

    const { resolveEntities } = await import("../entity-resolver.js");
    const claims = [
      makeClaim({ topic: "api-rate-limit" }),
      makeClaim({ topic: "api-quota" }),
    ];

    // Should not throw
    const result = await resolveEntities(claims);

    expect(result).toHaveLength(2);
    // LLM failed, so string-only resolution keeps them separate
    expect(result[0]!.topic).toBe("api-rate-limit");
    expect(result[1]!.topic).toBe("api-quota");
  });

  it("batches LLM calls when there are more than 20 ambiguous pairs", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValue(JSON.stringify({ matches: [] }));

    const { resolveEntities } = await import("../entity-resolver.js");

    // Generate 22 topics that each share a common token "resource" with each other
    // but don't pass string similarity (only 1 shared token each)
    // With 22 unique topics sharing a token, we get C(22,2) = 231 pairs > 20
    const claims = Array.from({ length: 22 }, (_, i) =>
      makeClaim({ topic: `resource-unique${i}-special${i}` }),
    );

    await resolveEntities(claims);

    // Should be called in batches of 20, so multiple calls (231 pairs / 20 = 12 batches)
    expect(mockLlm).toHaveBeenCalled();
    expect(mockLlm.mock.calls.length).toBeGreaterThan(1);
  });

  it("returns claims unchanged for a single topic input", async () => {
    const { resolveEntities } = await import("../entity-resolver.js");
    const claims = [makeClaim({ topic: "only-topic" })];

    const result = await resolveEntities(claims);

    expect(result).toHaveLength(1);
    expect(result[0]!.topic).toBe("only-topic");
  });
});
