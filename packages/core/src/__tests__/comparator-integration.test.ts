import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Claim } from "../types.js";

vi.mock("../llm.js", () => ({
  llm: vi.fn(),
  llmVision: vi.fn(),
}));

function makeClaim(
  overrides: Partial<Claim> & { text: string; type: Claim["type"] },
): Claim {
  return {
    id: `claim_${Math.random().toString(36).slice(2, 10)}`,
    surfaceUrl: "https://example.com/pricing",
    topic: "test-topic",
    confidence: 1,
    speaker: "company",
    temporalContext: "current",
    ...overrides,
  };
}

describe("findConflicts", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("returns no conflicts for deterministically equivalent claims (no LLM call needed)", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);

    const { findConflicts } = await import("../comparator.js");

    const claims = [
      makeClaim({
        text: "$49/mo",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "$49/month",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/features",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(0);
    // The LLM should not be called since the claims are deterministically equivalent
    expect(mockLlm).not.toHaveBeenCalled();
  });

  it("returns empty array when LLM throws (silent failure)", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockRejectedValueOnce(new Error("LLM service unavailable"));

    const { findConflicts, getSkippedClusterCount } = await import(
      "../comparator.js"
    );

    const claims = [
      makeClaim({
        text: "$49/month for Pro",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "$99/month for Pro plan",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/features",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(0);
    expect(getSkippedClusterCount()).toBe(1);
  });

  it("getSkippedClusterCount returns the count of failed clusters", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    // Two different clusters will fail
    mockLlm.mockRejectedValue(new Error("LLM service unavailable"));

    const { findConflicts, getSkippedClusterCount } = await import(
      "../comparator.js"
    );

    const claims = [
      // Cluster 1: pro-price
      makeClaim({
        text: "$49/month for Pro",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "$99/month for Pro plan",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/features",
      }),
      // Cluster 2: api-limit
      makeClaim({
        text: "10,000 API calls per month",
        type: "limit",
        topic: "api-limit",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "50,000 API requests per month",
        type: "limit",
        topic: "api-limit",
        surfaceUrl: "https://example.com/docs",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(0);
    expect(getSkippedClusterCount()).toBe(2);
  });

  it("produces conflicts when LLM returns valid contradictory response", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        groups: [
          {
            claim_indices: [0, 1],
            relationship: "contradictory",
            severity: "critical",
            explanation:
              "Pricing page says $49/month but features page says $99/month for the same Pro plan",
            recommendation:
              "Align the Pro plan price across all pages",
          },
        ],
      }),
    );

    const { findConflicts } = await import("../comparator.js");

    const claims = [
      makeClaim({
        text: "$49/month for Pro",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "$99/month for Pro plan",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/features",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(1);
    expect(conflicts[0]!.kind).toBe("contradiction");
    expect(conflicts[0]!.severity).toBe("critical");
    expect(conflicts[0]!.topic).toBe("pro-price");
    expect(conflicts[0]!.claims).toHaveLength(2);
    expect(conflicts[0]!.explanation).toContain("$49/month");
    expect(conflicts[0]!.recommendation).toBeTruthy();
  });

  it("skips clusters where all claims come from the same surface", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);

    const { findConflicts } = await import("../comparator.js");

    const claims = [
      makeClaim({
        text: "$49/month",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "Pro plan $49/month",
        type: "price",
        topic: "pro-price",
        surfaceUrl: "https://example.com/pricing",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(0);
    expect(mockLlm).not.toHaveBeenCalled();
  });

  it("ignores equivalent and compatible groups from LLM response", async () => {
    const { llm } = await import("../llm.js");
    const mockLlm = vi.mocked(llm);
    mockLlm.mockResolvedValueOnce(
      JSON.stringify({
        groups: [
          {
            claim_indices: [0, 1],
            relationship: "equivalent",
            severity: "info",
            explanation: "Same feature described differently",
            recommendation: "No action needed",
          },
        ],
      }),
    );

    const { findConflicts } = await import("../comparator.js");

    const claims = [
      makeClaim({
        text: "Includes SSO",
        type: "feature",
        topic: "pro-sso",
        surfaceUrl: "https://example.com/pricing",
      }),
      makeClaim({
        text: "Single sign-on included",
        type: "feature",
        topic: "pro-sso",
        surfaceUrl: "https://example.com/features",
      }),
    ];

    const conflicts = await findConflicts(claims);

    expect(conflicts).toHaveLength(0);
  });
});
